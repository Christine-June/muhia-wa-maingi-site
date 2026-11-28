import { useEffect, useState } from 'react';
import fallback from '../../data/site.json';

// Loads editable content from the server; renders instantly with the bundled defaults.
export function useSite() {
  const [site, setSite] = useState(fallback);
  useEffect(() => {
    fetch('/api/site')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setSite)
      .catch(() => {});
  }, []);
  return site;
}

export function useVideos() {
  const [state, setState] = useState({ loading: true, videos: [], channelUrl: '', error: '' });
  useEffect(() => {
    fetch('/api/videos')
      .then((r) => r.json())
      .then((d) =>
        setState({ loading: false, videos: d.videos || [], channelUrl: d.channelUrl || '', error: d.error || '' })
      )
      .catch(() => setState({ loading: false, videos: [], channelUrl: '', error: 'Could not load videos' }));
  }, []);
  return state;
}
