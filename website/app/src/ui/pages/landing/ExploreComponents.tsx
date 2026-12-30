import { Box, HStack, Icon } from "@/ui";
import { LuArrowRight } from "react-icons/lu";
import { Link } from "../../global/Link";
import { TOTAL_COMPONENTS } from "../components/catalog";

export default function ExploreComponents() {
    return (
        <Link
            _hover={{
                color: "fg",
                "& [data-explore-label]": { letterSpacing: "1.5px" },
                "& [data-explore-arrow]": { transform: "translateX(4px)" }
            }}
            alignSelf={"center"}
            color={"fg.medium"}
            to={"/docs/components"}
        >
            <HStack gap={2}>
                <Box
                    _motionReduce={{ transition: "none" }}
                    as="span"
                    data-explore-label=""
                    transition={"letter-spacing 0.25s cubic-bezier(0.22, 1, 0.36, 1)"}
                >
                    Explore all {TOTAL_COMPONENTS} components
                </Box>
                <Icon
                    _motionReduce={{ transition: "none" }}
                    data-explore-arrow=""
                    render={<LuArrowRight />}
                    transition={"transform {durations.normal} {easings.easeInOut}"}
                />
            </HStack>
        </Link>
    );
}
