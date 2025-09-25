import asyncio
from playwright import async_api

async def run_test():
    pw = None
    browser = None
    context = None
    
    try:
        # Start a Playwright session in asynchronous mode
        pw = await async_api.async_playwright().start()
        
        # Launch a Chromium browser in headless mode with custom arguments
        browser = await pw.chromium.launch(
            headless=True,
            args=[
                "--window-size=1280,720",         # Set the browser window size
                "--disable-dev-shm-usage",        # Avoid using /dev/shm which can cause issues in containers
                "--ipc=host",                     # Use host-level IPC for better stability
                "--single-process"                # Run the browser in a single process mode
            ],
        )
        
        # Create a new browser context (like an incognito window)
        context = await browser.new_context()
        context.set_default_timeout(5000)
        
        # Open a new page in the browser context
        page = await context.new_page()
        
        # Navigate to your target URL and wait until the network request is committed
        await page.goto("http://localhost:5174", wait_until="commit", timeout=10000)
        
        # Wait for the main page to reach DOMContentLoaded state (optional for stability)
        try:
            await page.wait_for_load_state("domcontentloaded", timeout=3000)
        except async_api.Error:
            pass
        
        # Iterate through all iframes and wait for them to load as well
        for frame in page.frames:
            try:
                await frame.wait_for_load_state("domcontentloaded", timeout=3000)
            except async_api.Error:
                pass
        
        # Interact with the page elements to simulate user flow
        # Navigate to the registration page by clicking the 'Cadastrar' button.
        frame = context.pages[-1]
        elem = frame.locator('xpath=html/body/div/div/div[2]/div[2]/button[2]').nth(0)
        await page.wait_for_timeout(3000); await elem.click(timeout=5000)
        

        # Fill the registration form with valid name, email, password, and confirm password, then submit the form.
        frame = context.pages[-1]
        elem = frame.locator('xpath=html/body/div/div/div[2]/form/div/input').nth(0)
        await page.wait_for_timeout(3000); await elem.fill('Test User')
        

        frame = context.pages[-1]
        elem = frame.locator('xpath=html/body/div/div/div[2]/form/div[2]/input').nth(0)
        await page.wait_for_timeout(3000); await elem.fill('testuser@example.com')
        

        frame = context.pages[-1]
        elem = frame.locator('xpath=html/body/div/div/div[2]/form/div[3]/input').nth(0)
        await page.wait_for_timeout(3000); await elem.fill('TestPassword123!')
        

        frame = context.pages[-1]
        elem = frame.locator('xpath=html/body/div/div/div[2]/form/div[4]/input').nth(0)
        await page.wait_for_timeout(3000); await elem.fill('TestPassword123!')
        

        frame = context.pages[-1]
        elem = frame.locator('xpath=html/body/div/div/div[2]/form/button').nth(0)
        await page.wait_for_timeout(3000); await elem.click(timeout=5000)
        

        # Assert that the user is redirected to the dashboard by checking the page title and navigation menu items.
        assert await frame.title() == 'Gestor Financeiro'
        nav_items = await frame.locator('nav >> text=Dashboard').all_text_contents()
        assert 'Dashboard' in nav_items or 'Dashboard' in (await frame.locator('nav').all_text_contents())
        # Assert that the user section is present with the label 'Usuário' and a logout option 'Sair'.
        user_label = await frame.locator('text=Usuário').first().text_content()
        assert user_label == 'Usuário'
        logout_text = await frame.locator('text=Sair').first().text_content()
        assert logout_text == 'Sair'
        # Assert that the overview section shows initial financial data with zero balances.
        saldo_total = await frame.locator('text=Saldo Total').first().text_content()
        assert 'R$ 0,00' in saldo_total
        total_receitas = await frame.locator('text=Total de Receitas').first().text_content()
        assert 'R$ 0,00' in total_receitas
        total_despesas = await frame.locator('text=Total de Despesas').first().text_content()
        assert 'R$ 0,00' in total_despesas
        # Assert that the latest entries table is empty, indicating no unauthorized data from other users.
        entries_count = await frame.locator('table >> tbody >> tr').count()
        assert entries_count == 0
        await asyncio.sleep(5)
    
    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()
            
asyncio.run(run_test())
    