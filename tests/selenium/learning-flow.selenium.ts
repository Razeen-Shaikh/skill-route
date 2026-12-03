import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { Builder, Browser, By, until, type WebDriver } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome";

const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const email = process.env.E2E_EMAIL ?? "alice@mail.com";
const password = process.env.E2E_PASSWORD ?? "password123";

let driver: WebDriver;

async function createDriver() {
    const options = new chrome.Options();
    options.addArguments("--headless=new", "--disable-gpu", "--window-size=1400,1000");
    if (process.env.CHROME_PATH) {
        options.setChromeBinaryPath(process.env.CHROME_PATH);
    } else if (process.platform === "win32") {
        options.setChromeBinaryPath("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe");
    }

    const browser = await new Builder().forBrowser(Browser.CHROME).setChromeOptions(options).build();
    await browser.manage().setTimeouts({ pageLoad: 60_000, implicit: 0 });
    return browser;
}

async function open(path: string) {
    await driver.get(`${baseUrl}${path}`);
}

async function visible(locator: By, timeout = 20_000) {
    const element = await driver.wait(until.elementLocated(locator), timeout);
    await driver.wait(until.elementIsVisible(element), timeout);
    return element;
}

async function signIn(accountPassword: string, accountEmail = email) {
    await open("/auth/login");
    await (await visible(By.css('input[placeholder="Email"]'))).sendKeys(accountEmail);
    await (await visible(By.css('input[placeholder="Password"]'))).sendKeys(accountPassword);
    await (await visible(By.css('button[type="submit"]'))).click();
}

describe("Selenium learning flow", () => {
    before(async () => {
        driver = await createDriver();
    });

    after(async () => {
        await driver?.quit();
    });

    it("shows the learning home page", async () => {
        await driver.manage().deleteAllCookies();
        await open("/");

        const heading = await visible(By.css("h1"));
        assert.match(await heading.getText(), /Build skills/i);
        await visible(By.linkText("Start learning free"));
    });

    it("sends a protected page to login and keeps the return path", async () => {
        await driver.manage().deleteAllCookies();
        await open("/dashboard");

        await driver.wait(async () => (await driver.getCurrentUrl()).includes("/auth/login"), 20_000);
        const url = await driver.getCurrentUrl();
        assert.match(url, /callbackUrl=%2Fdashboard/);
        assert.equal(await (await visible(By.css("h2"))).getText(), "Welcome back");
    });

    it("sends the admin page to login", async () => {
        await driver.manage().deleteAllCookies();
        await open("/admin");

        await driver.wait(async () => (await driver.getCurrentUrl()).includes("/auth/login"), 20_000);
        assert.match(await driver.getCurrentUrl(), /callbackUrl=%2Fadmin/);
    });

    it("rejects a wrong password", async () => {
        await driver.manage().deleteAllCookies();
        await signIn("not-the-password");

        await visible(By.css('[role="alert"]'));
        assert.match(await driver.getCurrentUrl(), /\/auth\/login/);
    });

    it("opens the dashboard for a verified learner", async () => {
        await driver.manage().deleteAllCookies();
        await signIn(password);

        await driver.wait(async () => (await driver.getCurrentUrl()).includes("/dashboard"), 30_000);
        const heading = await visible(By.css("h1"), 45_000);
        assert.match(await heading.getText(), /Welcome back/i);
        await visible(By.xpath("//*[normalize-space()='Grandmaster']"), 20_000);
    });

    it("keeps a learner out of the admin dashboard", async () => {
        await driver.manage().deleteAllCookies();
        await signIn(password, "bob@mail.com");
        await open("/admin");

        await driver.wait(async () => (await driver.getCurrentUrl()).includes("/dashboard"), 30_000);
        await visible(By.xpath("//h1[contains(., 'Welcome back')]"), 45_000);
        const adminCopy = await driver.findElements(By.xpath("//*[normalize-space()='Administration']"));
        assert.equal(adminCopy.length, 0);
    });

    it("shows the badge collection and a hover tooltip", async () => {
        await signIn(password);
        await open("/badges");

        await visible(By.xpath("//h1[normalize-space()='Your achievements']"), 45_000);
        const summary = await visible(By.xpath("//p[contains(normalize-space(.), ' of ') and contains(., 'earned')]"), 20_000);
        assert.match(await summary.getText(), /of \d+ earned/);

        const badge = await visible(By.xpath("(//*[normalize-space()='Perfect Score'])[1]"), 20_000);
        await driver.executeScript("arguments[0].scrollIntoView({block:'center'})", badge);
        await driver.actions({ async: true }).move({ origin: badge }).perform();

        const started = Date.now();
        let tooltipText = "";
        while (Date.now() - started < 10_000) {
            tooltipText = await driver.executeScript<string>(
                "return [...document.querySelectorAll('[role=tooltip]')].map((node) => node.innerText).join('\\n')"
            );
            if (tooltipText.includes("Score 100% on a quiz")) break;
            await driver.sleep(250);
        }
        assert.match(tooltipText, /Score 100% on a quiz/);
    });
});
