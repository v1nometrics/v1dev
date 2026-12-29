import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DoorHangerMap } from "./door-hanger-map";
import { OnboardingSchedule } from "./onboarding-schedule";
import { OutreachInventory } from "./outreach-inventory";

for (const Demo of [OutreachInventory, OnboardingSchedule, DoorHangerMap]) {
  test(`${Demo.name} renders its content but accepts no input before hydration`, () => {
    const html = renderToStaticMarkup(createElement(Demo, { locale: "pt-BR" }));
    const controls = html.match(/<(?:button|input)\b[^>]*>/g) ?? [];
    assert.ok(controls.length > 0);
    for (const control of controls) assert.match(control, /\sdisabled\b/);
    assert.match(html, /<figcaption[^>]*>.+<\/figcaption>/);
  });
}
