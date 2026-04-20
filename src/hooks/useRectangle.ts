import { useState, useCallback } from 'react';

const useRectangle = () => {
    const [rectangle, setRectangle] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
    const [isDrawing, setIsDrawing] = useState(false);

    const startDrawing = useCallback((startX: number, startY: number) => {
        setIsDrawing(true);
        setRectangle({ x: startX, y: startY, width: 0, height: 0 });
    }, []);

    const draw = useCallback((currentX: number, currentY: number) => {
        if (!isDrawing || !rectangle) return;

        const width = currentX - rectangle.x;
        const height = currentY - rectangle.y;

        setRectangle({ ...rectangle, width, height });
    }, [isDrawing, rectangle]);

    const stopDrawing = useCallback(() => {
        setIsDrawing(false);
    }, []);

    return {
        rectangle,
        isDrawing,
        startDrawing,
        draw,
        stopDrawing,
    };
};

export default useRectangle;