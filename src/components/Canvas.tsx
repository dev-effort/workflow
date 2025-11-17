import { useRef, useState } from "react";
import Node, { type Node as NodeType } from "./Node";

const Canvas = () => {
  const svgRef = useRef<SVGSVGElement>(null);

  const [nodes, setNodes] = useState<NodeType[]>([]);

  const addNode = (node: NodeType) => {
    setNodes([...nodes, node]);
  };

  const deleteNode = (node: NodeType) => {
    setNodes(nodes.filter((n) => n.id !== node.id));
  };

  const updateNode = (node: NodeType) => {
    setNodes(nodes.map((n) => (n.id === node.id ? node : n)));
  };

  const handleAddNode = (e: React.MouseEvent<SVGSVGElement>) => {
    const target = e.target as SVGElement;

    if (!svgRef.current) return;
    if (target.id !== "grid-background") return;

    const x = e.clientX;
    const y = e.clientY;
    addNode({ id: `node-${Date.now()}`, x, y } as NodeType);
  };

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      <svg ref={svgRef} width="100%" height="100%" onClick={handleAddNode}>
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
          <Node key={node.id} node={node} />
        ))}
      </svg>
    </div>
  );
};

export default Canvas;
