import { useRef, useState } from "react";
import Node, { type Node as NodeType } from "./Node";

const Canvas = () => {
  const svgRef = useRef<SVGSVGElement>(null);

  const [nodes, setNodes] = useState<NodeType[]>([]);

  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const getMousePosition = (evt: React.MouseEvent | MouseEvent) => {
    const CTM = svgRef.current?.getScreenCTM();
    if (!CTM) return { x: 0, y: 0 };

    return {
      x: (evt.clientX - CTM.e) / CTM.a,
      y: (evt.clientY - CTM.f) / CTM.d,
    };
  };

  const addNode = (node: NodeType) => {
    setNodes([...nodes, node]);
  };

  const handleAddNode = (e: React.MouseEvent<SVGSVGElement>) => {
    const target = e.target as SVGElement;
    if (!svgRef.current) return;

    if (draggingNodeId || target.id !== "grid-background") return;

    const { x, y } = getMousePosition(e);
    addNode({ id: `node-${Date.now()}`, x, y });
  };

  const handleNodeMouseDown = (e: React.MouseEvent<SVGElement>, id: string) => {
    e.stopPropagation();
    const node = nodes.find((n) => n.id === id);
    if (!node) return;

    const mousePosition = getMousePosition(e);

    setOffset({
      x: mousePosition.x - node.x,
      y: mousePosition.y - node.y,
    });
    setDraggingNodeId(id);
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!draggingNodeId) return;

    const mousePos = getMousePosition(e);

    setNodes((prevNodes) =>
      prevNodes.map((node) => {
        if (node.id === draggingNodeId) {
          return {
            ...node,
            x: mousePos.x - offset.x,
            y: mousePos.y - offset.y,
          };
        }
        return node;
      })
    );
  };

  const handleMouseUp = () => {
    setDraggingNodeId(null);
  };

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        onClick={handleAddNode}
        onMouseMove={handleMouseMove} // 드래그 이동 감지
        onMouseUp={handleMouseUp} // 드래그 종료 감지
        onMouseLeave={handleMouseUp} // 화면 밖으로 나갔을 때도 드래그 종료
      >
        <defs>
          <pattern
            id="grid"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="#e0e0e0"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect
          id="grid-background"
          width="100%"
          height="100%"
          fill="url(#grid)"
        />
        {nodes.map((node) => (
          <Node key={node.id} node={node} onMouseDown={handleNodeMouseDown} />
        ))}
      </svg>
    </div>
  );
};

export default Canvas;
