import { test } from "node:test";
import assert from "node:assert/strict";
import { camera, sphere } from "./orbit";

test("the moving globe aligns with the static geographic plate", () => {
  for (const [lon, lat, x, y] of [
    [-34.863, -7.115, 212.65, 251.9],
    [-0.481, 38.345, 331.28, 136.03],
  ]) {
    const point = sphere((lon * Math.PI) / 180, (lat * Math.PI) / 180);
    const [px, py] = camera(0, 0)(point);
    assert.ok(Math.hypot(px - x, py - y) < 0.01);
    for (const yaw of [-0.053, 0.062])
      for (const pitch of [-0.033, 0.033]) {
        const [u, v, z] = camera(yaw, pitch)(point);
        assert.ok(z > 0.7 && Math.hypot(u - x, v - y) < 13);
      }
  }
});
