/**
 * Direct database test script
 * Tests database functionality without web server
 */

// Import database directly
import { caseStudyDB } from './app/lib/automation/ai-growth/database';

async function testDatabase() {
  try {
    console.log('🧪 Testing database functionality...');
    
    // Test database listing
    const { data: caseStudies, error } = await caseStudyDB.list();
    
    if (error) {
      console.log('❌ Database error:', error);
      return;
    }
    
    console.log(`✅ Database contains ${caseStudies?.length || 0} case studies`);
    
    if (caseStudies && caseStudies.length > 0) {
      console.log('📋 Case Study Slugs:');
      caseStudies.forEach((cs, index) => {
        console.log(`  ${index + 1}. ${cs.slug}`);
      });
    } else {
      console.log('📭 No case studies found in database');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testDatabase();
