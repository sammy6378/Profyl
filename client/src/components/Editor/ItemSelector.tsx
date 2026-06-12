import { useState } from "react";
import { GripVertical, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

type SectionSelectorProps<T> = {
  title: string;
  allItems: T[];
  selectedItems: T[];
  onSelectionChange: (items: T[]) => void;
  onReorder: (items: T[]) => void;
  getLabel: (item: T) => string;
  itemId: (item: T) => string;
};

export function ItemSelector<T>({
  title,
  allItems,
  selectedItems,
  onSelectionChange,
  onReorder,
  getLabel,
  itemId,
}: SectionSelectorProps<T>) {
  const [dragging, setDragging] = useState<string | null>(null);

  const handleToggle = (item: T) => {
    const id = itemId(item);
    const isSelected = selectedItems.some((s) => itemId(s) === id);

    if (isSelected) {
      onSelectionChange(selectedItems.filter((s) => itemId(s) !== id));
    } else {
      onSelectionChange([...selectedItems, item]);
    }
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDragging(id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!dragging || dragging === targetId) return;

    const dragIndex = selectedItems.findIndex((s) => itemId(s) === dragging);
    const targetIndex = selectedItems.findIndex((s) => itemId(s) === targetId);

    if (dragIndex === -1 || targetIndex === -1) return;

    const reordered = [...selectedItems];
    [reordered[dragIndex], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[dragIndex],
    ];
    onReorder(reordered);
    setDragging(null);
  };

  return (
    <div className="space-y-3 border-b pb-4">
      <p className="font-medium text-sm">{title}</p>

      {/* All available items (unselected) */}
      {allItems.length === 0 ? (
        <p className="text-xs text-muted-foreground">No items available</p>
      ) : (
        <>
          {/* Selected items (draggable) */}
          {selectedItems.length > 0 && (
            <div className="space-y-2 bg-muted/40 p-3 rounded-md">
              {selectedItems.map((item) => (
                <div
                  key={itemId(item)}
                  draggable
                  onDragStart={(e) => handleDragStart(e, itemId(item))}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, itemId(item))}
                  className={`flex items-center gap-2 p-2 bg-white rounded border cursor-move ${
                    dragging === itemId(item) ? "opacity-50" : ""
                  }`}
                >
                  <GripVertical size={14} className="text-muted-foreground" />
                  <span className="text-xs flex-1">{getLabel(item)}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => handleToggle(item)}
                  >
                    <X size={12} />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Unselected items (checkboxes) */}
          <div className="space-y-2">
            {allItems
              .filter(
                (item) =>
                  !selectedItems.some((s) => itemId(s) === itemId(item)),
              )
              .map((item) => (
                <label
                  key={itemId(item)}
                  className="flex items-center gap-2 p-2 rounded hover:bg-muted/50 cursor-pointer text-xs"
                >
                  <Checkbox
                    checked={false}
                    onCheckedChange={() => handleToggle(item)}
                  />
                  <span>{getLabel(item)}</span>
                </label>
              ))}
          </div>
        </>
      )}
    </div>
  );
}
