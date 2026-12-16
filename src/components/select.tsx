"use client";

import { useLayoutEffect, useRef, type ComponentProps } from "react";

/**
 * A <select> that keeps its value when a form is reset.
 *
 * After a Server Action, React resets the form. A native reset puts each
 * select back on the option marked as its HTML default, but React's
 * `defaultValue` does not mark one, so the choice was lost whenever the
 * server returned validation errors. Marking the option here fixes that.
 */
export function Select({ defaultValue, ...props }: ComponentProps<"select">) {
  const ref = useRef<HTMLSelectElement>(null);

  useLayoutEffect(() => {
    const select = ref.current;
    if (!select || defaultValue === undefined || props.multiple) return;
    const wanted = String(defaultValue);
    for (const option of Array.from(select.options)) option.defaultSelected = option.value === wanted;
    // The reset that follows a submission runs before this effect, so restore the value too.
    select.value = wanted;
  }, [defaultValue, props.multiple]);

  return <select ref={ref} defaultValue={defaultValue} {...props} />;
}
