import { Flex, HStack, Text } from "@/ui";
import { Link } from "./Link";
import { DreamLogoMark } from "./Logo";

export default function Footer() {
    return (
        <Flex
            align="center"
            as="footer"
            bg="bg.panel/30"
            borderColor="border!"
            borderTop="1px solid"
            direction="column"
            gap={6}
            mt={{
                base: 20,
                md: 40
            }}
            px={4}
            py={8}
        >
            <Link to="/">
                <Flex
                    align="center"
                    gap={3}
                >
                    <DreamLogoMark boxSize="8" />
                    <Text
                        fontWeight="semibold"
                        size="lg"
                    >
                        Dreamy UI
                    </Text>
                </Flex>
            </Link>

            <HStack
                gap={6}
                justify="center"
            >
                <Link
                    color="fg.medium"
                    to="/docs"
                >
                    Documentation
                </Link>
                <Link
                    color="fg.medium"
                    to="/theme-builder"
                >
                    Theme Builder
                </Link>
                <Link
                    color="fg.medium"
                    isExternal
                    to="/github"
                >
                    GitHub
                </Link>
                <Link
                    color="fg.medium"
                    isExternal
                    to="/discord"
                >
                    Discord
                </Link>
                <Link
                    color="fg.medium"
                    isExternal
                    to="/bluesky"
                >
                    Bluesky
                </Link>
            </HStack>

            <Text
                color="fg.medium"
                size="sm"
            >
                Dreamy UI {new Date().getFullYear()}
            </Text>
        </Flex>
    );
}
