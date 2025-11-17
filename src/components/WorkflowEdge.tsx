import type { Node } from "../types/workflow";

interface WorkflowEdgeProps {
  source: Node;
  target: Node;
}

function WorkflowEdge({ source, target }: WorkflowEdgeProps) {
  // 소스 노드의 하단 중앙점
  const sourceX = source.x + source.width / 2;
  const sourceY = source.y + source.height;

  // 타겟 노드의 상단 중앙점
  const targetX = target.x + target.width / 2;
  const targetY = target.y;

  // 베지어 곡선을 위한 제어점 계산
  const controlPointOffset = Math.abs(targetY - sourceY) * 0.5;
  const controlPoint1Y = sourceY + controlPointOffset;
  const controlPoint2Y = targetY - controlPointOffset;

  // 경로 생성 (베지어 곡선 사용)
  const pathData = `M ${sourceX} ${sourceY} 
                    C ${sourceX} ${controlPoint1Y}, 
                      ${targetX} ${controlPoint2Y}, 
                      ${targetX} ${targetY}`;

  return (
    <g>
      {/* 화살표 마커 정의 */}
      <defs>
        <marker
          id="arrowhead"
          markerWidth="10"
          markerHeight="10"
          refX="10"
          refY="5"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <polygon points="0 0, 10 5, 0 10" fill="#666" />
        </marker>
      </defs>
      {/* 연결선 */}
      <path
        d={pathData}
        fill="none"
        stroke="#666"
        strokeWidth="2"
        markerEnd="url(#arrowhead)"
      />
    </g>
  );
}

export default WorkflowEdge;
