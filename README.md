---
description: Repository Information Overview
alwaysApply: true
---

# React Vite TypeScript Project Information

## Summary
A React application built with TypeScript and Vite, featuring 3D visualizations using Three.js and React Three Fiber. The project appears to be focused on rendering various 3D scenes and effects.

## Structure
- **src/**: Contains React components and application logic
- **public/**: Static assets including 3D models and textures
- **public/rendering/**: 3D assets and resources for rendering

## Language & Runtime
**Language**: TypeScript
**Version**: Using TypeScript 5.7.2
**Build System**: Vite 6.0.3
**Package Manager**: npm/pnpm (both lock files present)

## Dependencies
**Main Dependencies**:
- React 19.0.0
- React DOM 19.0.0
- Three.js 0.176.0
- @react-three/fiber 9.1.2
- @react-three/drei 10.1.2
- @react-three/postprocessing 3.0.4
- @loaders.gl/core 4.3.3
- dat.gui 0.7.9

**Development Dependencies**:
- TypeScript 5.7.2
- Vite 6.0.3
- ESLint 9.16.0
- @vitejs/plugin-react 4.3.4

## Build & Installation
```bash
# Install dependencies
npm install
# or
pnpm install

# Development server
npm run dev
# or
pnpm dev

# Production build
npm run build
# or
pnpm build
```

## Main Files
**Entry Point**: src/index.tsx
**Main Component**: src/App.tsx
**3D Scene**: src/Scene.tsx
**3D Components**:
- src/Globe.tsx
- src/AWindyDay.tsx
- src/JustAGirl.tsx
- src/Poimandres.tsx
- src/Reflection.tsx