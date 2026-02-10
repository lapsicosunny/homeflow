import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, RotateCcw } from 'lucide-react';
import './DashboardFlipCard.css';

export interface DashboardOption {
  id: string;
  title: string;
  description: string;
  route: string;
  color: string;
  illustration: React.ReactNode;
  icon: string; // ← Agregar esta propiedad
  Imagen: string;
}

export interface DashboardFlipCardProps extends DashboardOption {
  index: number;
  onHover?: () => void;
  onLeave?: () => void;
  onBackAction?: (() => void) | null;
}

export const DashboardFlipCard: React.FC<DashboardFlipCardProps> = ({
	icon,
	title,
	color,
	route,
	illustration,
	description,
	index,
	onHover,
	onLeave,
	onBackAction = null,

}) => {
	const navigate = useNavigate();
	const [isFlipped, setIsFlipped] = useState(false);

	const handleClick = () => {
		if (isFlipped) {
			// Si ya está volteada, navegar
			navigate(route);
		} else {
			// Si no, voltear primero
			setIsFlipped(true);
		}
	};

	return (
		<motion.div
			initial={{ opacity: 0, y: 50, rotateY: -30 }}
			animate={{ opacity: 1, y: 0, rotateY: 0 }}
			transition={{ 
				delay: index * 0.08,
				type: "spring",
				stiffness: 100,
				damping: 15
			}}
			whileHover={{ 
				scale: 1.05, 
				y: -8,
				rotateZ: isFlipped ? 0 : 2,
				transition: { duration: 0.2 }
			}}
			whileTap={{ scale: 0.98 }}
			onHoverStart={onHover}
			onHoverEnd={onLeave}
			onClick={handleClick}
			className="cursor-pointer flip-card"
		>
			<motion.div
				animate={{ rotateY: isFlipped ? 180 : 0 }}
				transition={{ 
					duration: 0.6,
					type: "spring",
					stiffness: 100,
					damping: 15
				}}
				className="flip-card-inner"
			>
				{/* FRENTE de la card */}
				<div
					className={`flip-card-front bg-gradient-to-br ${color} rounded-2xl p-6 shadow-lg border-2 border-white/50 
										 flex flex-col items-center justify-center`}
				>
					<motion.div 
						className="text-6xl mb-4 drop-shadow-md"
						animate={{
							scale: [1, 1.1, 1],
							rotate: [0, 5, -5, 0]
						}}
						transition={{
							duration: 3,
							repeat: Infinity,
							ease: "easeInOut"
						}}
					>
						<img 
  src={`/iconos/${icon}.png`} 
  alt={title}
  className="dashboard-icon"
/>
					</motion.div>
					<h3 className="text-xl font-bold text-gray-800 text-center mb-2">
						{title}
					</h3>
          
					{/* Indicador visual de que puede voltear */}
					<motion.div 
						className="flip-indicator"
						animate={{ opacity: [0.4, 0.8, 0.4] }}
						transition={{ duration: 2, repeat: Infinity }}
					>
						<span>👆</span>
						<span>Toca para ver</span>
					</motion.div>
				</div>

				{/* DORSO de la card */}
				<div
					className="flip-card-back bg-white rounded-2xl p-6 shadow-xl border-2 border-primary-200 
										 flex flex-col items-center justify-center"
				>
					{/* Ilustración/Animación */}
					<div className="flex-1 flex items-center justify-center mb-3">
						{illustration}
					</div>
          
					{/* Descripción */}
					<p className="text-sm text-gray-700 text-center font-medium leading-snug mb-3">
						{description}
					</p>
          
					{/* Botón de acción */}
					<motion.button
						type="button"
						whileHover={{ scale: 1.05 }}
						whileTap={{ scale: 0.95 }}
						className="flip-card-button"
						onClick={(e) => {
							e.stopPropagation();
							if (onBackAction) {
								onBackAction();
							} else {
								navigate(route);
							}
						}}
					>
						Ir →
					</motion.button>
				</div>
			</motion.div>
		</motion.div>
	);
};
