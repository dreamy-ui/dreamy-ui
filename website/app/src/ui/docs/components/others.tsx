import { Button, Flex, Switch } from "@/ui";
import { bouncyDefaultTransition } from "@dreamy-ui/react";
import { MotionConfig } from "motion/react";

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

export function BouncySwitchDemo() {
    return (
        <Flex
            gap={6}
            wrap={"wrap"}
        >
            <Switch defaultChecked>Default motion</Switch>
            <MotionConfig transition={bouncyDefaultTransition}>
                <Switch
                    css={{
                        "& [data-part=thumb]": {
                            transition:
                                "transform 0.42s cubic-bezier(0.34, 1.48, 0.64, 1), width {durations.fast} {easings.easeInOut}, background {durations.normal} {easings.easeInOut}"
                        }
                    }}
                    defaultChecked
                    thumbProps={{ transition: bouncyDefaultTransition }}
                >
                    Bouncy spring
                </Switch>
            </MotionConfig>
        </Flex>
    );
}
