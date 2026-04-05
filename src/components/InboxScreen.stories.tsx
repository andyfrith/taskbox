import type { Meta, StoryObj } from "@storybook/react-vite";

import { waitFor, waitForElementToBeRemoved } from "storybook/test";

import { http, HttpResponse } from "msw";

import { useLayoutEffect } from "react";

import { MockedState } from "./TaskList.stories";

import { resetTaskboxStore } from "../lib/store";

import InboxScreen from "./InboxScreen";

function ResetStoreDecorator({ children }: { children: React.ReactNode }) {
  useLayoutEffect(() => {
    resetTaskboxStore();
    return () => {
      resetTaskboxStore();
    };
  }, []);

  return <>{children}</>;
}

const meta = {
  component: InboxScreen,
  title: "InboxScreen",
  decorators: [
    (story) => (
      <ResetStoreDecorator>{story()}</ResetStoreDecorator>
    ),
  ],
  tags: ["autodocs"],
} satisfies Meta<typeof InboxScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get("https://jsonplaceholder.typicode.com/todos?userId=1", () => {
          return HttpResponse.json(MockedState.tasks);
        }),
      ],
    },
  },
  play: async ({ canvas, userEvent }) => {
    // Waits for the component to transition from the loading state
    await waitForElementToBeRemoved(await canvas.findByTestId("loading"));
    // Waits for the component to be updated based on the store
    await waitFor(async () => {
      // Simulates pinning the first task
      await userEvent.click(canvas.getByLabelText("pinTask-1"));
      // Simulates pinning the third task
      await userEvent.click(canvas.getByLabelText("pinTask-3"));
    });
  },
};

export const Error: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get("https://jsonplaceholder.typicode.com/todos?userId=1", () => {
          return new HttpResponse(null, {
            status: 403,
          });
        }),
      ],
    },
  },
};
