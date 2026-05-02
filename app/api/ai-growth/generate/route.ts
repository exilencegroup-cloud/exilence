/**
 * AI GROWTH ENGINE - GENERATION API
 * 
 * Main endpoint for generating AI case studies
 * POST /api/ai-growth/generate
 */

import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { CASE_STUDY_GENERATION_PROMPT, SLUG_GENERATION_PROMPT } from '@/app/lib/ai-growth/prompts/master-brain';
import { comprehensiveValidation, prepareForDatabase } from '@/app/lib/ai-growth/validation';
import { aiGrowthDB } from '@/app/lib/ai-growth/database';
import type { GenerationRequest, GenerationResponse } from '@/app/lib/ai-growth/types';

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

/**
 * POST handler - Generate new case study
 */
export async function POST(request: NextRequest) {
  try {
    const body: GenerationRequest = await request.json();
    
    // Validate request
    if (!body.topic) {
      return NextResponse.json(
        { success: false, error: 'Topic is required' },
        { status: 400 }
      );
    }

    // Log workflow start
    const workflowLog = await aiGrowthDB.workflows.log({
      workflowName: 'case-study-generation',
      status: 'running',
      startedAt: new Date().toISOString(),
      inputData: body,
    });

    try {
      // Step 1: Generate case study content
      const generationPrompt = CASE_STUDY_GENERATION_PROMPT
        .replace('{{TOPIC}}', body.topic)
        .replace('{{TARGET_AUDIENCE}}', body.targetAudience || 'B2B SaaS companies')
        .replace('{{GEO_TARGET}}', body.geoTarget?.join(', ') || 'USA, UK, Canada')
        .replace('{{INTENT}}', body.intent || 'transactional');

      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: generationPrompt },
          { role: 'user', content: `Generate case study about: ${body.topic}` }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7,
        max_tokens: 4000,
      });

      const rawContent = completion.choices[0].message.content;
      
      if (!rawContent) {
        throw new Error('OpenAI returned empty content');
      }

      // Step 2: Parse and validate
      let parsedContent;
      try {
        parsedContent = JSON.parse(rawContent);
      } catch (parseError) {
        await aiGrowthDB.workflows.updateStatus(
          workflowLog.data?.id || '',
          'failed',
          {
            errorMessage: `JSON parse error: ${String(parseError)}`,
            errorStack: rawContent.substring(0, 500),
          }
        );
        
        return NextResponse.json(
          { 
            success: false, 
            error: 'Failed to parse AI output',
            rawOutput: rawContent.substring(0, 1000),
          },
          { status: 500 }
        );
      }

      // Step 3: Comprehensive validation with optimization
      const validation = await comprehensiveValidation(parsedContent);
      
      if (!validation.valid) {
        await aiGrowthDB.workflows.updateStatus(
          workflowLog.data?.id || '',
          'failed',
          {
            errorMessage: `Validation failed: ${validation.errors?.join(', ')}`,
            outputData: parsedContent,
          }
        );

        return NextResponse.json(
          {
            success: false,
            error: 'Content validation failed',
            validationErrors: validation.errors,
            warnings: validation.warnings,
            score: validation.score,
            rawOutput: parsedContent,
          },
          { status: 422 }
        );
      }

      // Step 4: Generate unique slug if not provided
      let slug = parsedContent.slug;
      if (!slug || typeof slug !== 'string') {
        // Generate from title
        const slugCompletion = await openai.chat.completions.create({
          model: 'gpt-4-turbo-preview',
          messages: [
            { 
              role: 'system', 
              content: SLUG_GENERATION_PROMPT.replace('{{TITLE}}', parsedContent.heroData.h1) 
            },
          ],
          temperature: 0.3,
          max_tokens: 50,
        });
        slug = slugCompletion.choices[0].message.content?.trim() || 
               parsedContent.heroData.h1.toLowerCase().replace(/[^a-z0-9]+/g, '-').substring(0, 50);
      }

      // Ensure unique slug
      slug = await aiGrowthDB.caseStudies.generateUniqueSlug(slug);

      // Step 5: Prepare and save to database with optimized data
      const caseStudyData = prepareForDatabase({
        ...validation.optimized!,
        slug,
      });

      const saveResult = await aiGrowthDB.caseStudies.create(caseStudyData);

      if (saveResult.error) {
        await aiGrowthDB.workflows.updateStatus(
          workflowLog.data?.id || '',
          'failed',
          {
            errorMessage: `Database save failed: ${saveResult.error.message}`,
            outputData: caseStudyData,
          }
        );

        return NextResponse.json(
          {
            success: false,
            error: 'Failed to save case study',
          },
          { status: 500 }
        );
      }

      // Step 6: Update workflow log
      await aiGrowthDB.workflows.updateStatus(
        workflowLog.data?.id || '',
        'success',
        {
          outputData: { caseStudyId: saveResult.data?.id, slug: saveResult.data?.slug },
        }
      );

      // Success response with optimization data
      const response: GenerationResponse = {
        success: true,
        data: validation.optimized!,
        metadata: {
          score: validation.score,
          warnings: validation.warnings,
          suggestions: validation.suggestions,
          designHints: validation.designHints,
        },
      };

      return NextResponse.json(response);

    } catch (error) {
      // Log workflow failure
      await aiGrowthDB.workflows.updateStatus(
        workflowLog.data?.id || '',
        'failed',
        {
          errorMessage: error instanceof Error ? error.message : String(error),
          errorStack: error instanceof Error ? error.stack : undefined,
        }
      );

      console.error('Case study generation error:', error);
      
      return NextResponse.json(
        {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error during generation',
        },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('API error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * GET handler - List generated case studies
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const status = searchParams.get('status') as 'draft' | 'published' | 'archived' | undefined;
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');

    const result = await aiGrowthDB.caseStudies.list({
      status,
      limit,
      offset,
    });

    if (result.error) {
      return NextResponse.json(
        { success: false, error: result.error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.data,
      count: result.count,
    });

  } catch (error) {
    console.error('API error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
