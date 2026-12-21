import os
import pytest
from playwright.sync_api import sync_playwright


@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as playwright:
        browser_instance = playwright.chromium.launch(headless=True)
        yield browser_instance
        browser_instance.close()


@pytest.fixture
def page(browser):
    page_instance = browser.new_page(accept_downloads=True)
    page_instance.goto(os.environ.get("SIGNALSCOPE_URL", "http://127.0.0.1:5173"))
    yield page_instance
    page_instance.close()
