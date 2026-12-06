import { Button } from "@/ui";

export function LinkButton() {
    return (
        <Button
            render={
                <a
                    href="https://dreamy-ui.com"
                    rel="noreferrer"
                    target="_blank"
                />
            }
            variant={"outline"}
        >
            Visit Dreamy UI
        </Button>
    );
}
