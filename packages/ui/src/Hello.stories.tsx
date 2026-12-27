import type { Meta, StoryObj } from "@storybook/react-vite";
import { Hello } from "./Hello";

const meta: Meta<typeof Hello> = { component: Hello };
export default meta;

export const Default: StoryObj<typeof Hello> = { args: { name: "TV" } };
