export type Node = {
  id: string;
  x: number;
  y: number;
};

type Props = {
  node: Node;
};

const Node = ({ node }: Props) => {
  return (
    <g transform={`translate(${node.x}, ${node.y})`} style={{ cursor: "move" }}>
      <rect width={300} height={50} fill="red" stroke="black" strokeWidth={1} />
      {/* 연결 포인트 상단   */}
      <circle
        cx={150}
        cy={0}
        r={5}
        fill="yellow"
        stroke="black"
        strokeWidth={1}
        style={{ cursor: "crosshair" }}
      />
      {/* 연결 포인트 하단 */}
      <circle
        cx={150}
        cy={50}
        r={5}
        fill="yellow"
        stroke="black"
        strokeWidth={1}
        style={{ cursor: "crosshair" }}
      />
      {/* 연결 포인트 좌측 */}
      <circle
        cx={0}
        cy={25}
        r={5}
        fill="yellow"
        stroke="black"
        strokeWidth={1}
        style={{ cursor: "crosshair" }}
      />
      {/* 연결 포인트 우측 */}
      <circle
        cx={300}
        cy={25}
        r={5}
        fill="yellow"
        stroke="black"
        strokeWidth={1}
        style={{ cursor: "crosshair" }}
      />
    </g>
  );
};

export default Node;
