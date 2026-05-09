/**
 * Script to generate case studies using the error-free system
 */

// Import the generator function
async function generateCaseStudies() {
  try {
    console.log('Starting case study generation...');
    
    // Import the generator
    const { generateAllCaseStudies } = await import('../app/lib/case-study-generator.ts');
    
    // Generate all case studies
    const result = await generateAllCaseStudies();
    
    console.log('Generation completed:', result);
    
    if (result.success) {
      console.log(`✅ Successfully generated ${result.count} case studies`);
    } else {
      console.log(`⚠️ Generated ${result.count} case studies with errors`);
      if (result.error) {
        console.error('Error:', result.error);
      }
    }
    
  } catch (error) {
    console.error('Failed to generate case studies:', error);
  }
}

// Run the generation
generateCaseStudies();
