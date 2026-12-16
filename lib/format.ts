// Convierte el slug de una categoría en texto legible: "home-decoration" → "home decoration"
export function formatCategory(category: string): string {
  return category.replaceAll("-", " ");
}
