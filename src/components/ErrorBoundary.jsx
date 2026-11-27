import { Component } from 'react';

/** If the 3D scene crashes, switch to the simple 2D version instead of showing a blank page. */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    // eslint-disable-next-line no-console
    console.error('3D scene failed, showing the 2D version.', error);
    if (this.props.onError) this.props.onError(error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
