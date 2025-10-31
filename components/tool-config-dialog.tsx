import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { BuiltInTool } from "@shared/builtin-tools";

interface ToolConfigDialogProps {
  tool: BuiltInTool | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (config: Record<string, any>) => void;
  initialConfig?: Record<string, any>;
}

export function ToolConfigDialog({
  tool,
  open,
  onOpenChange,
  onSave,
  initialConfig = {},
}: ToolConfigDialogProps) {
  const [config, setConfig] = useState<Record<string, any>>({});

  useEffect(() => {
    if (open && tool) {
      setConfig(initialConfig);
    } else if (!open) {
      setConfig({});
    }
  }, [open, tool]);

  if (!tool || !tool.requiresConfig || !tool.configSchema) {
    return null;
  }

  const handleSave = () => {
    onSave(config);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="dialog-tool-config">
        <DialogHeader>
          <DialogTitle>Configure {tool.displayName}</DialogTitle>
          <DialogDescription>
            Enter the required configuration for this tool
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {Object.entries(tool.configSchema).map(([key, type]) => (
            <div key={key} className="space-y-2">
              <Label htmlFor={key} className="capitalize">
                {key.replace(/([A-Z])/g, " $1").trim()}
              </Label>
              <Input
                id={key}
                value={config[key] || ""}
                onChange={(e) =>
                  setConfig({ ...config, [key]: e.target.value })
                }
                placeholder={`Enter ${key}...`}
                data-testid={`input-config-${key}`}
              />
              <p className="text-xs text-muted-foreground">
                Type: {type as string}
              </p>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel"
          >
            Cancel
          </Button>
          <Button onClick={handleSave} data-testid="button-save-config">
            Save Configuration
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
