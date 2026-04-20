import React from 'react';

interface RulerProps {
	width: number;
	height: number;
	step?: number;
	majorStep?: number;
	color?: string;
}

const Ruler: React.FC<RulerProps> = ({
	width,
	height,
	step = 10,
	majorStep = 50,
	color = 'rgba(79, 142, 247, 0.7)',
}) => {
	const topTicks = Array.from({ length: Math.floor(width / step) + 1 }, (_, i) => i * step);
	const leftTicks = Array.from({ length: Math.floor(height / step) + 1 }, (_, i) => i * step);

	return (
		<>
			<div
				style={{
					position: 'absolute',
					top: 0,
					left: 0,
					right: 0,
					height: 16,
					borderBottom: `1px solid ${color}`,
					background: 'rgba(255, 255, 255, 0.65)',
					pointerEvents: 'none',
					zIndex: 1,
				}}
			>
				{topTicks.map((tick) => {
					const isMajor = tick % majorStep === 0;
					return (
						<div
							key={`top-${tick}`}
							style={{
								position: 'absolute',
								left: tick,
								top: 0,
								width: 1,
								height: isMajor ? 12 : 7,
								background: color,
							}}
						>
							{isMajor && tick > 0 && (
								<span
									style={{
										position: 'absolute',
										top: -1,
										left: 3,
										fontSize: 9,
										color,
										fontWeight: 700,
									}}
								>
									{tick}
								</span>
							)}
						</div>
					);
				})}
			</div>

			<div
				style={{
					position: 'absolute',
					top: 0,
					left: 0,
					bottom: 0,
					width: 16,
					borderRight: `1px solid ${color}`,
					background: 'rgba(255, 255, 255, 0.65)',
					pointerEvents: 'none',
					zIndex: 1,
				}}
			>
				{leftTicks.map((tick) => {
					const isMajor = tick % majorStep === 0;
					return (
						<div
							key={`left-${tick}`}
							style={{
								position: 'absolute',
								top: tick,
								left: 0,
								height: 1,
								width: isMajor ? 12 : 7,
								background: color,
							}}
						>
							{isMajor && tick > 0 && (
								<span
									style={{
										position: 'absolute',
										top: -5,
										left: 1,
										fontSize: 9,
										color,
										fontWeight: 700,
										transform: 'rotate(-90deg)',
										transformOrigin: 'top left',
									}}
								>
									{tick}
								</span>
							)}
						</div>
					);
				})}
			</div>
		</>
	);
};

export default Ruler;
