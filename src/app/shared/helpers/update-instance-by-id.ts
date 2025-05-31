export function updateInstanceById<T extends { id: number | string }>(
  items: T[],
  id: T['id'],
  newValues: Partial<T>
): T[] {
  return items.map(item => {
    if (item.id === id) {
      Object.assign(item, newValues);
    }
    return item;
  });
}
