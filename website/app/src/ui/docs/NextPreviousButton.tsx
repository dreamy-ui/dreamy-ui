import { Flex } from "@/ui";
import { Icon } from "@/ui";
import { HStack } from "@/ui";
import { Text } from "@/ui";
import { BiChevronLeft, BiChevronRight } from "react-icons/bi";
import { Link } from "../global/Link";
import { formatDocsLabel } from "~/src/functions/string";

interface NextPreviousButtonProps {
    direction: "previous" | "next";
    to: string;
    label: string;
}

export default function NextPreviousButton({ direction, to, label }: NextPreviousButtonProps) {
    return (
        <Link
            border={"default"}
            className="group"
            display={"flex"}
            p={"4!"}
            rounded={"l2"}
            to={to}
            w={"50%"}
        >
            <Flex
                align={direction === "previous" ? "start" : "end"}
                col
                gap={1.5}
                w={"full"}
            >
                <Text
                    color={"fg.medium"}
                    normal
                    size="sm"
                >
                    {direction === "previous" ? "Previous" : "Next"}
                </Text>
                <HStack gap={"1!"}>
                    {direction === "previous" && (
                        <Icon
                            _groupHover={{
                                transform: "translateX(-4px)"
                            }}
                            render={<BiChevronLeft />}
                            transition={"transform {durations.fast} {easings.easeInOut}"}
                        />
                    )}
                    <Text size={"sm"}>{formatDocsLabel(label)}</Text>
                    {direction === "next" && (
                        <Icon
                            _groupHover={{
                                transform: "translateX(4px)"
                            }}
                            render={<BiChevronRight />}
                            transition={"transform {durations.fast} {easings.easeInOut}"}
                        />
                    )}
                </HStack>
            </Flex>
        </Link>
    );
}
