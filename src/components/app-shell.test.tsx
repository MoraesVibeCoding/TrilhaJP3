import { afterEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppShell } from "./app-shell";

const pathname = vi.hoisted(() => ({ current: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));
const signOut = vi.hoisted(() => vi.fn());
vi.mock("@/app/entrar/actions", () => ({ signOut }));

afterEach(() => {
  cleanup();
  pathname.current = "/";
});

test("exposes banner, navigation and main landmarks", () => {
  render(
    <AppShell>
      <h1>Conteúdo</h1>
    </AppShell>,
  );
  expect(screen.getByRole("navigation", { name: "Principal" })).toBeDefined();
  expect(screen.getByRole("main")).toBeDefined();
  expect(screen.getByRole("heading", { name: "Conteúdo" })).toBeDefined();
});

test("marks Retomar as current on the home route", () => {
  render(<AppShell>x</AppShell>);
  expect(
    screen.getByRole("link", { name: "Retomar" }).getAttribute("aria-current"),
  ).toBe("page");
  expect(
    screen.getByRole("link", { name: "Demandas" }).getAttribute("aria-current"),
  ).toBeNull();
});

test("marks Demandas as current on /demandas and nested routes", () => {
  pathname.current = "/demandas/abc";
  render(<AppShell>x</AppShell>);
  expect(
    screen.getByRole("link", { name: "Demandas" }).getAttribute("aria-current"),
  ).toBe("page");
  expect(
    screen.getByRole("link", { name: "Retomar" }).getAttribute("aria-current"),
  ).toBeNull();
});

test("marks Projetos as current on its page (T4)", () => {
  pathname.current = "/projetos";
  render(<AppShell>x</AppShell>);
  expect(
    screen.getByRole("link", { name: "Projetos" }).getAttribute("aria-current"),
  ).toBe("page");
  expect(
    screen.getByRole("link", { name: "Retomar" }).getAttribute("aria-current"),
  ).toBeNull();
});

test("Conta fica na navegação, logo acima do Sair, e marca a página atual (senha, fatia 3)", () => {
  pathname.current = "/conta";
  render(<AppShell>x</AppShell>);
  const link = screen.getByRole("link", { name: "Conta" });
  expect(link.getAttribute("href")).toBe("/conta");
  expect(link.getAttribute("aria-current")).toBe("page");
  expect(link.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  expect(link.closest("li")?.nextElementSibling).toBeNull();
});

test("offers a skip link to the main content", () => {
  render(<AppShell>x</AppShell>);
  const skip = screen.getByRole("link", { name: "Pular para o conteúdo" });
  expect(skip.getAttribute("href")).toBe("#conteudo");
  expect(screen.getByRole("main").id).toBe("conteudo");
});

test("menu button toggles the navigation on small screens", () => {
  render(<AppShell>x</AppShell>);
  const button = screen.getByRole("button", { name: "Abrir menu" });
  expect(button.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(button);
  expect(
    screen
      .getByRole("button", { name: "Fechar menu" })
      .getAttribute("aria-expanded"),
  ).toBe("true");
});

test("includes the theme toggle", () => {
  render(<AppShell>x</AppShell>);
  expect(
    screen.getByRole("button", { name: /Ativar modo (escuro|claro)/ }),
  ).toBeDefined();
});

test("includes the focus/complete mode toggle", () => {
  render(<AppShell>x</AppShell>);
  expect(
    screen.getByRole("button", { name: /Ativar modo (foco|completo)/ }),
  ).toBeDefined();
});

test("Projetos is a working link now (T4), no longer coming soon", () => {
  render(<AppShell>x</AppShell>);
  expect(
    screen.getByRole("link", { name: "Projetos" }).getAttribute("href"),
  ).toBe("/projetos");
});

test("offers Sair, which submits the sign-out action", () => {
  render(<AppShell>x</AppShell>);
  const button = screen.getByRole("button", { name: "Sair" });
  expect(button.getAttribute("type")).toBe("submit");
  expect(button.closest("form")).not.toBeNull();
});

test("Sair fica logo depois da navegação, não no pé da barra", () => {
  render(<AppShell>x</AppShell>);
  const next = screen.getByRole("navigation", {
    name: "Principal",
  }).nextElementSibling;
  expect(next?.tagName).toBe("FORM");
  expect(next?.textContent).toBe("Sair");
});

test("each navigation item and Sair carry a decorative brand icon, so the name stays the text", () => {
  render(<AppShell>x</AppShell>);
  for (const name of ["Retomar", "Demandas", "Projetos"]) {
    const link = screen.getByRole("link", { name });
    expect(link.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  }
  const sair = screen.getByRole("button", { name: "Sair" });
  expect(sair.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
});
