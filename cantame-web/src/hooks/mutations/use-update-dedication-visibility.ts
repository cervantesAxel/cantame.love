import { type InfiniteData, useMutation, useQueryClient } from "@tanstack/react-query";
import updateDedicationVisibility from "@/fetchers/dedication/update-dedication-visibility";
import { queryKeys } from "@/lib/query-keys";
import type { CursorPagination, Page } from "@/types/api";
import type { Dedication } from "@/types/dedication";

type DedicationPages = InfiniteData<Page<Dedication, CursorPagination>, string | undefined>;

function useUpdateDedicationVisibility() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateDedicationVisibility,
    // The switch must answer instantly; the server's answer confirms it or rolls it back
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.dedications.mine });
      const previous = queryClient.getQueryData<DedicationPages>(queryKeys.dedications.mine);
      queryClient.setQueryData<DedicationPages>(queryKeys.dedications.mine, (data) =>
        data && {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            items: page.items.map((item) => (item.id === id ? { ...item, status } : item)),
          })),
        },
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.dedications.mine, context.previous);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.dedications.mine });
    },
  });
}

export default useUpdateDedicationVisibility;
