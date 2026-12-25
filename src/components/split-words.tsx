import { Children, cloneElement, isValidElement, type ReactNode } from "react";

/** Puts every word in an element of its own, also inside links and emphasis, so that each can be lit. */
export function splitWords(content: ReactNode): ReactNode {
  return Children.map(content, (child) => {
    if (typeof child === "string") return child.split(/(\s+)/).map((part, index) => (part.trim() ? <span key={index} className="word">{part}</span> : part));
    if (isValidElement<{ children?: ReactNode }>(child) && child.props.children) return cloneElement(child, undefined, splitWords(child.props.children));
    return child;
  });
}
