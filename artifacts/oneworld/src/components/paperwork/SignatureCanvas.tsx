import { useRef, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Pencil, Type, RotateCcw } from "lucide-react";

interface SignatureCanvasProps {
  label: string;
  onChange: (signature: string, type: "drawn" | "typed") => void;
  value?: string;
  signatureType?: "drawn" | "typed";
}

export default function SignatureCanvas({ label, onChange, value, signatureType = "drawn" }: SignatureCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [typedName, setTypedName] = useState("");
  const [activeTab, setActiveTab] = useState<"draw" | "type">(signatureType === "typed" ? "type" : "draw");

  const getPos = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height),
    };
  }, []);

  const startDrawing = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setIsDrawing(true);
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  }, [getPos]);

  const draw = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = "#0B1120";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }, [isDrawing, getPos]);

  const stopDrawing = useCallback(() => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current!;
    const dataUrl = canvas.toDataURL("image/png");
    onChange(dataUrl, "drawn");
  }, [isDrawing, onChange]);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onChange("", "drawn");
  }, [onChange]);

  const handleTypedChange = useCallback((val: string) => {
    setTypedName(val);
    onChange(val, "typed");
  }, [onChange]);

  return (
    <div className="space-y-3">
      <Label className="font-medium text-sm">{label}</Label>
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "draw" | "type")}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="draw" className="flex items-center gap-1.5">
            <Pencil className="w-3.5 h-3.5" /> Draw
          </TabsTrigger>
          <TabsTrigger value="type" className="flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5" /> Type
          </TabsTrigger>
        </TabsList>
        <TabsContent value="draw" className="mt-2">
          <div className="border rounded-lg overflow-hidden bg-white">
            <canvas
              ref={canvasRef}
              width={600}
              height={150}
              className="w-full h-[120px] touch-none cursor-crosshair"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
            <div className="px-3 py-2 border-t flex justify-between items-center bg-muted/30">
              <span className="text-xs text-muted-foreground">Sign above using mouse or finger</span>
              <Button type="button" variant="ghost" size="sm" onClick={clearCanvas} className="h-7 text-xs">
                <RotateCcw className="w-3 h-3 mr-1" /> Clear
              </Button>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="type" className="mt-2">
          <div className="space-y-2">
            <input
              type="text"
              value={typedName}
              onChange={(e) => handleTypedChange(e.target.value)}
              placeholder="Type your full name"
              className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {typedName && (
              <div className="border rounded-lg p-4 bg-white">
                <p className="font-serif text-xl text-primary italic" style={{ fontFamily: "'Dancing Script', cursive, serif" }}>
                  {typedName}
                </p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
