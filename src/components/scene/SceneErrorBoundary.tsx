import { Component, ErrorInfo, ReactNode } from 'react';
import { PORTFOLIO_PROFILE } from '../../data/portfolio';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class SceneErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D Scene Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="webgl-fallback">
          <h2>WebGL 3D View Unavailable</h2>
          <p>
            Your browser or graphics driver blocked 3D WebGL rendering, but you can still explore all portfolio stations using the dock below!
          </p>
          <a className="btn-primary" href={PORTFOLIO_PROFILE.githubUrl} target="_blank" rel="noreferrer">
            Visit GitHub Profile ↗
          </a>
        </div>
      );
    }
    return this.props.children;
  }
}
