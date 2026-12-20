import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

export const useNavTriggerStore = create<NavTriggerStore>()(
  immer(
    devtools((set) => ({
      // 기본은 전체 노트. 출판된 글은 트리에서 점으로 표시된다.
      isPublish: false,
      open: false,
      expand: 0,
      collapse: 0,
      reveal: null,
      revealFolder: (path: string) =>
        set(
          (state) => {
            state.reveal = { path, n: (state.reveal?.n ?? 0) + 1 };
            state.open = true;
          },
          undefined,
          "navTrigger/reveal",
        ),
      triggerExpand: () =>
        set(
          (state) => {
            state.expand += 1;
          },
          undefined,
          "navTrigger/expand",
        ),
      triggerCollapse: () =>
        set(
          (state) => {
            state.collapse += 1;
          },
          undefined,
          "navTrigger/collapse",
        ),
      changePublish: (newState: boolean) =>
        set((state) => {
          state.isPublish = newState;
        }),
      navOpen: () =>
        set((state) => {
          state.open = true;
        }),
      navClose: () =>
        set((state) => {
          state.open = false;
        }),
    })),
  ),
);

export const useBreadStore = create<BreadStore>()(
  immer(
    devtools((set) => ({
      crumb: "",
      setCrumb: (newPath: string) => {
        set((state) => {
          state.crumb = newPath;
        });
      },
    })),
  ),
);
