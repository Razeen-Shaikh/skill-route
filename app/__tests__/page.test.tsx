import { render, screen } from "@testing-library/react";
import HomeContent from "@/app/HomeContent";

describe("home page", () => {
    it("asks a visitor to create an account", () => {
        render(<HomeContent isAuthenticated={false} />);

        expect(screen.getByRole("heading", { name: /build skills/i })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /start learning free/i })).toHaveAttribute(
            "href",
            "/auth/register"
        );
    });

    it("continues a signed-in learner on the roadmaps", () => {
        render(<HomeContent isAuthenticated />);

        expect(screen.getByRole("link", { name: /continue learning/i })).toHaveAttribute(
            "href",
            "/roadmaps"
        );
    });
});
