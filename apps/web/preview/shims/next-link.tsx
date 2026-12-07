// Ersatz für next/link in der statischen Vorschau (siehe preview/hash-router.ts).
import { type AnchorHTMLAttributes, forwardRef, type MouseEvent } from "react";
import { navigate, toHash } from "../hash-router";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string };

const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ href, onClick, ...rest }, ref) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    navigate(href);
  }
  return <a ref={ref} href={toHash(href)} onClick={handleClick} {...rest} />;
});

export default Link;
