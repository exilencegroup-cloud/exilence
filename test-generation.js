/**
 * Direct test script for case study generation
 * Run with: node test-generation.js
 */

const { generateAllCaseStudies } = require('./app/lib/case-study-generator');

async function testGeneration() {
  try {
    console.log('🧪 Testing case study generation...');
    
    const result = await generateAllCaseStudies();
    
    console.log('✅ Generation Result:', result);
    console.log(`📊 Generated ${result.count} case studies`);
    
    if (result.success) {
      console.log('🎉 All case studies generated successfully!');
    } else {
      console.log('❌ Generation failed:', result.error);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testGeneration();
