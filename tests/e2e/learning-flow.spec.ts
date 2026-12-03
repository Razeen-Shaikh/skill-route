import { expect, test, type Page } from "@playwright/test";

const email = process.env.E2E_EMAIL ?? "alice@mail.com";
const password = process.env.E2E_PASSWORD ?? "password123";

async function signIn(page: Page) {
    await page.goto("/auth/login");
    await page.getByPlaceholder("Email").fill(email);
    await page.getByPlaceholder("Password").fill(password);
    await page.getByRole("button", { name: "Login", exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard/);
}

test.describe("guest access", () => {
    test("shows the learning home page", async ({ page }) => {
        await page.goto("/");

        await expect(page.getByRole("heading", { name: /build skills/i })).toBeVisible();
        await expect(page.getByRole("link", { name: /start learning free/i })).toBeVisible();
    });

    test("sends a protected page to login and keeps the return path", async ({ page }) => {
        await page.goto("/dashboard");

        await expect(page).toHaveURL(/\/auth\/login\?callbackUrl=%2Fdashboard/);
        await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
    });

    test("sends the admin page to login", async ({ page }) => {
        await page.goto("/admin");

        await expect(page).toHaveURL(/\/auth\/login\?callbackUrl=%2Fadmin/);
    });
});

test.describe("sign in", () => {
    test("rejects a wrong password", async ({ page }) => {
        await page.goto("/auth/login");
        await page.getByPlaceholder("Email").fill(email);
        await page.getByPlaceholder("Password").fill("not-the-password");
        await page.getByRole("button", { name: "Login", exact: true }).click();

        await expect(page.getByRole("alert")).toBeVisible();
        await expect(page).toHaveURL(/\/auth\/login/);
    });

    test("opens the dashboard for a verified learner", async ({ page }) => {
        await signIn(page);

        await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible();
        await expect(page.getByText("Grandmaster").first()).toBeVisible();
    });

    test("keeps a learner out of the admin dashboard", async ({ page }) => {
        await page.goto("/auth/login");
        await page.getByPlaceholder("Email").fill("bob@mail.com");
        await page.getByPlaceholder("Password").fill(password);
        await page.getByRole("button", { name: "Login", exact: true }).click();
        await expect(page).toHaveURL(/\/dashboard/);
        await page.goto("/admin");

        await expect(page).toHaveURL(/\/dashboard/);
        await expect(page.getByText("Administration")).toHaveCount(0);
    });
});

test.describe("badges", () => {
    test("shows the collection and a readable hover tooltip", async ({ page }) => {
        test.setTimeout(90_000);
        await signIn(page);
        await page.goto("/badges");

        await expect(page.getByRole("heading", { name: "Your achievements" })).toBeVisible({
            timeout: 45_000,
        });
        await expect(page.getByText(/of \d+ earned/)).toBeVisible();

        const badge = page.getByText("Perfect Score", { exact: true }).first();
        await badge.hover();

        const tooltip = page.getByRole("tooltip");
        await expect(tooltip).toBeVisible();
        await expect(tooltip).toContainText("Score 100% on a quiz");
    });
});
