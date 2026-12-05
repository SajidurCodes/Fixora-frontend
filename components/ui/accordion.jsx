"use client";
import * as Primitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
export const Accordion = Primitive.Root;
export const AccordionItem = Primitive.Item;
export function AccordionTrigger({ className, children, ...props }) {
  return (
    <Primitive.Header>
      <Primitive.Trigger
        className={cn("accordion-trigger", className)}
        {...props}
      >
        {children}
        <ChevronDown size={16} aria-hidden="true" />
      </Primitive.Trigger>
    </Primitive.Header>
  );
}
export function AccordionContent({ children, ...props }) {
  return (
    <Primitive.Content className="accordion-content" {...props}>
      {children}
    </Primitive.Content>
  );
}
