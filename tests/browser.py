"""Run against a local checkout, or give the deployed URL as the first argument."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv)>1 else (Path(__file__).resolve().parents[1]/'index.html').as_uri()

def exercise(browser, width, height, retry):
    mobile = width <= 430
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=mobile, is_mobile=mobile)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(5000)
    page.goto(URL)
    def check():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not errors, errors
    def in_view(selector):
        assert page.locator(selector).evaluate('''el=>{
            const rect=el.getBoundingClientRect()
            return rect.height>0 && rect.top>=0 && rect.bottom<=innerHeight+1
        }'''),selector
    def press(selector):
        btn = page.locator(selector)
        if mobile:
            btn.tap()
        else:
            btn.press('Enter')
        check()
    def answer(i):
        press(f'.choices button:nth-child({i})')
    def slide():
        slider = page.locator('#easy')
        slider.press('Home')
        for i in range(1,10):
            n = 40 + i*5
            assert page.locator('.week').last.locator('.solid').count() == n
            assert page.locator('.week').last.locator('.easy').count() == i
            assert page.locator('.week').first.locator('.solid').count() == 70
            assert page.locator('#next').is_visible() == (n<70)
            assert str(n)+'%' in page.inner_text('#live')
            slider.press('ArrowRight')
        for _ in range(4):
            press('#harder')
        assert page.input_value('#easy') == '50'
        press('#easier')
        assert 'tied' in page.inner_text('#live')
        press('#harder')
    check()
    answer(2)
    if mobile:
        for _ in range(3):
            press('#harder')
        in_view('#next')
        in_view('#easy')
    press('#reset')
    assert page.locator('.choices button').count() == 3
    if not mobile:
        page.keyboard.press('Tab')
        assert page.locator('.choices button').first.evaluate('e=>e===document.activeElement')
        page.keyboard.press('Enter')
    else:
        answer(3)
    slide()
    press('#next')
    def test(correct):
        if retry:
            for i in range(1,4):
                if i!=correct:
                    answer(i)
                    assert page.inner_text('#feedback')
                    in_view('#feedback')
        answer(correct)
    test(2)
    test(3)
    assert '65%' in page.inner_text('#data')
    press('#transfer')
    test(2)
    test(1)
    def submit(values):
        for name,value in zip(['upEasy','upTotal','downEasy','downTotal'],values):
            page.fill('#'+name,str(value))
        press('#reports button')
    for invalid in ['', 'xx', '2e1', '99', '0500']:
        submit([invalid,55,20,40])
        assert 'Fill all four' in page.inner_text('#feedback')
        in_view('#feedback')
    if retry:
        submit([40,50,20,50])
        assert 'ties' in page.inner_text('#feedback') and 'sum' in page.inner_text('#feedback')
        in_view('#feedback')
        submit([30,45,80,70])
        assert page.inner_text('#feedback').count('other way') == 2
        submit([90,75,40,50])
        assert 'Keep it' in page.inner_text('#feedback')
    submit([90,75,10,35] if retry else [50,55,30,45])
    assert ('0 of 5' if retry else '5 of 5') in page.inner_text('#data')
    assert ('4 attempts' if retry else 'First try') in page.inner_text('#data')
    assert ('75%' if retry else '55%') in page.inner_text('.task')
    assert ('35%' if retry else '45%') in page.inner_text('.task')
    assert '58' in page.inner_text('.task')
    press('#redo')
    assert 'Both routes improved' in page.inner_text('h1')
    assert page.locator('#reports').count()==0
    answer(1)
    assert page.input_value('#easy') == '80'
    press('#reset')
    check()
    page.close()
    print('PASS', width, height, 'feedback' if retry else 'first try')

with sync_playwright() as p:
    with p.chromium.launch(channel='chrome') as browser:
        print('Chrome',browser.version)
        for spec in [(1280,900,False),(1024,768,True),(768,1024,False),(390,844,True),(375,667,True),(320,568,True),(320,640,False)]:
            exercise(browser,*spec)
