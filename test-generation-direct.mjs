/**
 * Direct test script for case study generation
 * Run with: node test-generation-direct.mjs
 */

import { generateAllCaseStudies } from './app/lib/case-study-generator.js';

async function testGeneration() {
  try {
    console.log('🧪 Testing case study generation...');
    
    const result = await generateAllCaseStudies();
    
    console.log('✅ Generation Result:', result);
    console.log(`📊 Generated ${result.count} case studies`);
    
    if (result.success) {
      console.log('🎉 All case studies generated successfully!');
      console.log('📋 Case Study Slugs:', result.caseStudies?.map(cs => cs.slug) || []);
    } else {
      console.log('❌ Generation failed:', result.error);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testGeneration();
