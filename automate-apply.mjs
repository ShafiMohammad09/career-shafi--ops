import { chromium } from 'playwright';

(async () => {
  console.log("Launching browser to automate Airtable job application...");
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log("Navigating to job page...");
    await page.goto('https://job-boards.greenhouse.io/airtable/jobs/8442397002', { waitUntil: 'networkidle' });

    console.log("Filling out personal information...");
    await page.fill('input#first_name', 'Shafi');
    await page.fill('input#last_name', 'Mohammad');
    await page.fill('input#email', 'shafimohammad.me@gmail.com');
    await page.fill('input#phone', '+917013345662');

    // Upload Resume
    console.log("Uploading resume...");
    await page.setInputFiles('input#resume', 'output/001-Airtable-CV.pdf');
    await page.waitForTimeout(3000);

    // LinkedIn Profile & Website (Greenhouse usually maps these to specific question IDs, but we can search by label)
    console.log("Filling out custom questions...");
    const textInputs = await page.$$('input[type="text"]');
    for (const input of textInputs) {
        const id = await input.getAttribute('id');
        if (!id) continue;
        const label = await page.evaluate(el => {
            const labelEl = document.querySelector(`label[for="${el.id}"]`) || el.closest('.field')?.querySelector('label');
            return labelEl ? labelEl.innerText.toLowerCase() : '';
        }, input);

        if (label.includes('linkedin')) {
            await input.fill('https://linkedin.com/in/shafimohammad');
        } else if (label.includes('website') || label.includes('portfolio') || label.includes('github')) {
            await input.fill('https://github.com/shafimohammad');
        }
    }

    console.log("Checking for 'Submit Application' button...");
    const submitButton = await page.$('input[type="submit"], button[type="submit"], input[id="submit_app"]');

    if (submitButton) {
        console.log("Submitting application...");
        await submitButton.click();
        console.log("Application submitted successfully!");

        await page.waitForTimeout(5000);
    } else {
        console.log("Could not find submit button.");
    }

  } catch (e) {
    console.error("Error during automation:", e);
  } finally {
    await browser.close();
  }
})();
