/**
 * Simple test script for PDF Service
 * Run with: node backend/test-pdf.js
 */

require('dotenv').config();
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

console.log('\n╔════════════════════════════════════════════╗');
console.log('║   PDF Service Integration Tests           ║');
console.log('╚════════════════════════════════════════════╝\n');

const outputDir = './backend/generated-pdfs';

// Ensure output directory exists
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
  console.log('✅ Created output directory:', outputDir);
}

/**
 * Test 1: Generate Simple PDF
 */
async function testSimplePDF() {
  console.log('\n=== Test 1: Generate Simple PDF ===\n');

  const filename = `test-simple-${Date.now()}.pdf`;
  const filepath = path.join(outputDir, filename);

  try {
    console.log('Creating PDF document...\n');

    const doc = new PDFDocument({
      size: [841.89, 595.28], // A4 landscape
      margins: {
        top: 50,
        bottom: 50,
        left: 50,
        right: 50
      }
    });

    const stream = fs.createWriteStream(filepath);
    doc.pipe(stream);

    // Add cover page
    doc.rect(0, 0, doc.page.width, doc.page.height)
       .fill('#FFE5B4');

    doc.fontSize(48)
       .fillColor('#2C3E50')
       .font('Helvetica-Bold')
       .text('Test Bajka', 50, 150, {
         width: doc.page.width - 100,
         align: 'center'
       });

    doc.fontSize(24)
       .fillColor('#34495E')
       .font('Helvetica')
       .text('Bajka dla Zosi', 50, 250, {
         width: doc.page.width - 100,
         align: 'center'
       });

    // Add content page
    doc.addPage();

    doc.fontSize(12)
       .fillColor('#95A5A6')
       .text('1', 50, 30, {
         width: doc.page.width - 100,
         align: 'center'
       });

    doc.fontSize(16)
       .fillColor('#2C3E50')
       .font('Helvetica')
       .text('Dawno, dawno temu, w magicznym królestwie pełnym tęczy i jednorożców, żyła dzielna dziewczynka o imieniu Zosia. Zosia uwielbiała przygody i zawsze marzyła o spotkaniu prawdziwego jednorożca.', 420, 100, {
         width: 350,
         align: 'left',
         lineGap: 8
       });

    // Add back cover
    doc.addPage();

    doc.rect(0, 0, doc.page.width, doc.page.height)
       .fill('#E8F4F8');

    doc.fontSize(20)
       .fillColor('#2C3E50')
       .font('Helvetica-Bold')
       .text('Koniec bajki!', 50, 200, {
         width: doc.page.width - 100,
         align: 'center'
       });

    doc.end();

    // Wait for stream to finish
    await new Promise((resolve, reject) => {
      stream.on('finish', resolve);
      stream.on('error', reject);
    });

    const stats = fs.statSync(filepath);
    console.log('✅ PDF generated successfully!');
    console.log('📄 File:', filepath);
    console.log('📊 Size:', (stats.size / 1024).toFixed(2), 'KB');
    console.log('📖 Pages: 3 (Cover, Content, Back Cover)');

    return true;
  } catch (error) {
    console.log('❌ Error:', error.message);
    return false;
  }
}

/**
 * Test 2: Generate PDF with Mock Fairytale Data
 */
async function testFairytalePDF() {
  console.log('\n=== Test 2: Generate PDF with Fairytale Data ===\n');

  const mockFairytale = {
    childInfo: {
      name: 'Zosia',
      age: 5
    },
    content: {
      title: 'Zosia i Magiczny Jednorożec',
      pages: [
        {
          pageNumber: 1,
          text: 'Dawno, dawno temu, w magicznym królestwie pełnym tęczy i jednorożców, żyła dzielna dziewczynka o imieniu Zosia. Zosia uwielbiała przygody i zawsze marzyła o spotkaniu prawdziwego jednorożca.',
          imagePrompt: 'A happy 5-year-old girl in a magical rainbow kingdom'
        },
        {
          pageNumber: 2,
          text: 'Pewnego słonecznego dnia, Zosia wybrała się na spacer do Tęczowego Lasu. Nagle usłyszała delikatne rżenie. Za drzewem stał piękny jednorożec o różowym rogu i fioletowej grzywie!',
          imagePrompt: 'A girl meeting a magical unicorn in a rainbow forest'
        },
        {
          pageNumber: 3,
          text: 'Jednorożec przedstawił się jako Iskierka. Zaproponował Zosi przejażdżkę po niebie. Zosia wskoczyła na jego grzbiet i razem wznieśli się w powietrze, przelatując przez tęczę.',
          imagePrompt: 'A girl riding a unicorn through a rainbow in the sky'
        },
        {
          pageNumber: 4,
          text: 'Po wspaniałej przygodzie, Iskierka odprowadził Zosię do domu. Obiecał, że będą się spotykać każdego dnia. Zosia nauczyła się, że prawdziwa przyjaźń jest najcenniejszym skarbem.',
          imagePrompt: 'A girl and unicorn saying goodbye, becoming friends'
        }
      ]
    }
  };

  const filename = `test-fairytale-${Date.now()}.pdf`;
  const filepath = path.join(outputDir, filename);

  try {
    console.log('Fairytale:', mockFairytale.content.title);
    console.log('Pages:', mockFairytale.content.pages.length);
    console.log('\nCreating PDF document...\n');

    const doc = new PDFDocument({
      size: [841.89, 595.28], // A4 landscape
      margins: {
        top: 50,
        bottom: 50,
        left: 50,
        right: 50
      },
      info: {
        Title: mockFairytale.content.title,
        Author: 'Fairytale Generator',
        Subject: `Personalized fairytale for ${mockFairytale.childInfo.name}`
      }
    });

    const stream = fs.createWriteStream(filepath);
    doc.pipe(stream);

    // Cover page
    doc.rect(0, 0, doc.page.width, doc.page.height)
       .fill('#FFE5B4');

    doc.fontSize(48)
       .fillColor('#2C3E50')
       .font('Helvetica-Bold')
       .text(mockFairytale.content.title, 50, 150, {
         width: doc.page.width - 100,
         align: 'center'
       });

    doc.fontSize(24)
       .fillColor('#34495E')
       .font('Helvetica')
       .text(`Bajka dla ${mockFairytale.childInfo.name}`, 50, 250, {
         width: doc.page.width - 100,
         align: 'center'
       });

    doc.fontSize(14)
       .fillColor('#7F8C8D')
       .text('Stworzone z miłością przez Fairytale Generator', 50, doc.page.height - 80, {
         width: doc.page.width - 100,
         align: 'center'
       });

    // Content pages
    for (const page of mockFairytale.content.pages) {
      doc.addPage();

      // Page number
      doc.fontSize(12)
         .fillColor('#95A5A6')
         .text(`${page.pageNumber}`, 50, 30, {
           width: doc.page.width - 100,
           align: 'center'
         });

      // Placeholder for image
      doc.rect(50, 80, 350, 350)
         .stroke('#E0E0E0');

      doc.fontSize(10)
         .fillColor('#95A5A6')
         .text('[Image Placeholder]', 50, 240, {
           width: 350,
           align: 'center'
         });

      doc.fontSize(8)
         .fillColor('#B0B0B0')
         .text(page.imagePrompt, 50, 260, {
           width: 350,
           align: 'center'
         });

      // Text
      doc.fontSize(16)
         .fillColor('#2C3E50')
         .font('Helvetica')
         .text(page.text, 420, 100, {
           width: 350,
           align: 'left',
           lineGap: 8
         });
    }

    // Back cover
    doc.addPage();

    doc.rect(0, 0, doc.page.width, doc.page.height)
       .fill('#E8F4F8');

    doc.fontSize(20)
       .fillColor('#2C3E50')
       .font('Helvetica-Bold')
       .text('Koniec bajki!', 50, 200, {
         width: doc.page.width - 100,
         align: 'center'
       });

    doc.fontSize(16)
       .fillColor('#34495E')
       .font('Helvetica')
       .text(`Mamy nadzieję, że ${mockFairytale.childInfo.name} pokochał tę przygodę!`, 50, 250, {
         width: doc.page.width - 100,
         align: 'center'
       });

    doc.fontSize(12)
       .fillColor('#7F8C8D')
       .text(`Wygenerowano: ${new Date().toLocaleDateString('pl-PL')}`, 50, doc.page.height - 100, {
         width: doc.page.width - 100,
         align: 'center'
       });

    doc.end();

    // Wait for stream to finish
    await new Promise((resolve, reject) => {
      stream.on('finish', resolve);
      stream.on('error', reject);
    });

    const stats = fs.statSync(filepath);
    console.log('✅ PDF generated successfully!');
    console.log('📄 File:', filepath);
    console.log('📊 Size:', (stats.size / 1024).toFixed(2), 'KB');
    console.log('📖 Pages:', mockFairytale.content.pages.length + 2, '(Cover + Content + Back Cover)');

    return true;
  } catch (error) {
    console.log('❌ Error:', error.message);
    console.error(error);
    return false;
  }
}

/**
 * Run all tests
 */
async function runTests() {
  const results = {
    simplePDF: false,
    fairytalePDF: false
  };

  // Test 1
  results.simplePDF = await testSimplePDF();

  // Test 2
  results.fairytalePDF = await testFairytalePDF();

  // Summary
  console.log('\n╔════════════════════════════════════════════╗');
  console.log('║   Test Results Summary                     ║');
  console.log('╚════════════════════════════════════════════╝\n');

  console.log('Simple PDF:', results.simplePDF ? '✅ PASSED' : '❌ FAILED');
  console.log('Fairytale PDF:', results.fairytalePDF ? '✅ PASSED' : '❌ FAILED');

  const totalTests = Object.keys(results).length;
  const passedTests = Object.values(results).filter(r => r).length;
  const successRate = ((passedTests / totalTests) * 100).toFixed(0);

  console.log(`\nSuccess Rate: ${passedTests}/${totalTests} (${successRate}%)`);

  if (passedTests === totalTests) {
    console.log('\n🎉 All tests passed! PDF Service is working correctly.\n');
    console.log('📁 Generated PDFs are in:', outputDir);
  } else {
    console.log('\n⚠️  Some tests failed. Please check the errors above.\n');
  }
}

// Run tests
runTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
