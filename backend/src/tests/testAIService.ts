import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../../.env') });

import aiService from '../services/aiService';
import { AgeGroup } from '../../shared/types';

/**
 * Test AI Service - Generate Fairytale Content
 */
async function testGenerateContent() {
  console.log('\n=== Testing AI Service - Generate Content ===\n');

  const testChildInfo = {
    name: 'Zosia',
    age: 5,
    ageGroup: AgeGroup.PRESCHOOL,
    interests: ['jednorożce', 'tęcze', 'przygody'],
    favoriteAnimals: ['kotek', 'królik'],
    favoriteColors: ['różowy', 'fioletowy'],
    favoriteCharacters: ['Elsa z Krainy Lodu']
  };

  try {
    console.log('Child Info:', JSON.stringify(testChildInfo, null, 2));
    console.log('\nGenerating fairytale content...\n');

    const startTime = Date.now();
    const content = await aiService.generateFairytaleContent(testChildInfo);
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log('✅ Content generated successfully!');
    console.log(`⏱️  Duration: ${duration}s`);
    console.log('\n--- Generated Content ---');
    console.log('Title:', content.title);
    console.log('Total Pages:', content.pages.length);
    console.log('\nFirst Page:');
    console.log('  Text:', content.pages[0].text.substring(0, 100) + '...');
    console.log('  Image Prompt:', content.pages[0].imagePrompt);

    return content;
  } catch (error: any) {
    console.error('❌ Error generating content:', error.message);
    throw error;
  }
}

/**
 * Test AI Service - Generate Image
 */
async function testGenerateImage() {
  console.log('\n=== Testing AI Service - Generate Image ===\n');

  const testPrompt = 'A happy 5-year-old girl named Zosia playing with a magical unicorn in a colorful rainbow garden, children\'s book illustration style, vibrant colors, friendly and safe for kids';

  try {
    console.log('Image Prompt:', testPrompt);
    console.log('\nGenerating image...\n');

    const startTime = Date.now();
    const imageUrl = await aiService.generateImage(testPrompt);
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log('✅ Image generated successfully!');
    console.log(`⏱️  Duration: ${duration}s`);
    console.log('Image URL:', imageUrl);

    return imageUrl;
  } catch (error: any) {
    console.error('❌ Error generating image:', error.message);
    throw error;
  }
}

/**
 * Test AI Service - Analyze Photos
 */
async function testAnalyzePhotos() {
  console.log('\n=== Testing AI Service - Analyze Photos ===\n');

  const testPhotos = [
    '/uploads/test-photo-1.jpg',
    '/uploads/test-photo-2.jpg'
  ];

  try {
    console.log('Photos:', testPhotos);
    console.log('\nAnalyzing photos...\n');

    const description = await aiService.analyzeChildPhotos(testPhotos);

    console.log('✅ Photos analyzed successfully!');
    console.log('Description:', description);

    return description;
  } catch (error: any) {
    console.error('❌ Error analyzing photos:', error.message);
    throw error;
  }
}

/**
 * Run all tests
 */
async function runAllTests() {
  console.log('\n╔════════════════════════════════════════════╗');
  console.log('║   AI Service Integration Tests            ║');
  console.log('╚════════════════════════════════════════════╝\n');

  console.log('Using: OpenAI API');
  console.log('OpenAI API Key:', process.env.OPENAI_API_KEY ? process.env.OPENAI_API_KEY.substring(0, 10) + '...' : 'not set');

  const results = {
    contentGeneration: false,
    imageGeneration: false,
    photoAnalysis: false
  };

  // Test 1: Generate Content
  try {
    await testGenerateContent();
    results.contentGeneration = true;
  } catch (error) {
    console.error('Content generation test failed');
  }

  // Test 2: Generate Image
  try {
    await testGenerateImage();
    results.imageGeneration = true;
  } catch (error) {
    console.error('Image generation test failed');
  }

  // Test 3: Analyze Photos
  try {
    await testAnalyzePhotos();
    results.photoAnalysis = true;
  } catch (error) {
    console.error('Photo analysis test failed');
  }

  // Summary
  console.log('\n╔════════════════════════════════════════════╗');
  console.log('║   Test Results Summary                     ║');
  console.log('╚════════════════════════════════════════════╝\n');

  console.log('Content Generation:', results.contentGeneration ? '✅ PASSED' : '❌ FAILED');
  console.log('Image Generation:', results.imageGeneration ? '✅ PASSED' : '❌ FAILED');
  console.log('Photo Analysis:', results.photoAnalysis ? '✅ PASSED' : '❌ FAILED');

  const totalTests = Object.keys(results).length;
  const passedTests = Object.values(results).filter(r => r).length;
  const successRate = ((passedTests / totalTests) * 100).toFixed(0);

  console.log(`\nSuccess Rate: ${passedTests}/${totalTests} (${successRate}%)`);

  if (passedTests === totalTests) {
    console.log('\n🎉 All tests passed! AI Service is working correctly.\n');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the errors above.\n');
  }
}

// Run tests if executed directly
if (require.main === module) {
  runAllTests()
    .then(() => {
      console.log('Tests completed.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Test execution failed:', error);
      process.exit(1);
    });
}

export { testGenerateContent, testGenerateImage, testAnalyzePhotos, runAllTests };
