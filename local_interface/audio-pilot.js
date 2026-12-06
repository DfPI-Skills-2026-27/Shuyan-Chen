"use strict";
(() => {
  const element = id => document.getElementById(id);
  let study = null;
  let requestNumber = 0;
  let filteredTracks = [];
  let page = 0;
  const pageSize = 4;
  const message = value => { element('audio-message').textContent = value; };

  async function jsonRequest(url, options) {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'The audio study is unavailable.');
    return data;
  }

  function pauseBrowserAudio() {
    document.querySelectorAll('#audio-tracks audio').forEach(player => player.pause());
  }

  function render(tracks) {
    filteredTracks = tracks;
    page = 0;
    renderPage();
  }

  function renderPage() {
    pauseBrowserAudio();
    const tracks = filteredTracks.slice(page * pageSize, (page + 1) * pageSize);
    const list = element('audio-tracks');
    list.replaceChildren();
    for (const track of tracks) {
      const card = document.createElement('article');
      card.className = 'audio-card';
      const title = document.createElement('h3');
      title.textContent = `${track.artist} / ${track.track}`;
      const cover = document.createElement('img');
      cover.className = 'audio-cover';
      cover.src = `/image/${encodeURIComponent(track.cover.dataset)}/${encodeURIComponent(track.cover.id)}`;
      cover.alt = track.release_title || track.track;
      cover.loading = 'lazy';
      const release = document.createElement('p');
      release.className = 'hint';
      release.textContent = `${track.duration_seconds}-second representative excerpt / ${track.release_title || track.track}`;
      const measures = document.createElement('p');
      measures.className = 'hint';
      measures.textContent = `Bass ${Math.round(track.measurements.bass_power_fraction * 100)}% · spectral centre ${Math.round(track.measurements.spectral_centroid_hz)} Hz`;
      const predictions = document.createElement('p');
      predictions.className = 'hint';
      predictions.textContent = 'Model predictions · ' + track.predictions.slice(0, 3)
        .map(item => `${item.label} (${item.mean_score.toFixed(2)})`).join(' · ');
      const player = document.createElement('audio');
      player.controls = true;
      player.preload = 'none';
      player.src = track.preview_url;
      player.setAttribute('aria-label', `Listen to ${track.artist} ${track.track}`);
      const playButton = document.createElement('button');
      playButton.type = 'button';
      playButton.className = 'outline-button';
      playButton.textContent = 'Play excerpt';
      playButton.setAttribute('aria-label', `Play excerpt / ${track.artist} / ${track.track}`);
      playButton.onclick = async () => {
        if (!player.paused) { player.pause(); return; }
        try { await player.play(); }
        catch (error) { message('The excerpt could not play. ' + error.message); }
      };
      player.addEventListener('pause', () => {
        playButton.textContent = 'Play excerpt';
        playButton.setAttribute('aria-label', `Play excerpt / ${track.artist} / ${track.track}`);
      });
      player.addEventListener('error', () => { message(`Audio unavailable / ${track.artist} / ${track.track}`); });
      player.addEventListener('play', () => {
        playButton.textContent = 'Pause excerpt';
        playButton.setAttribute('aria-label', `Pause excerpt / ${track.artist} / ${track.track}`);
        document.querySelectorAll('#audio-tracks audio').forEach(other => {
          if (other !== player) other.pause();
        });
      });
      const choose = document.createElement('button');
      choose.className = 'dna-select';
      choose.type = 'button';
      choose.dataset.key = track.cover.dataset + '/' + track.cover.id;
      choose.onclick = async () => {
        if (dnaBusy) return;
        try {
          const record = await jsonRequest('/api/record/' + encodeURIComponent(track.cover.dataset) + '/' + encodeURIComponent(track.cover.id));
          toggleDNA(record);
        } catch (error) { message(error.message); }
      };
      const source = document.createElement('a');
      source.href = track.source_page;
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      source.textContent = 'Sample source';
      source.className = 'hint';
      card.append(cover, title, release, measures, predictions, player, playButton, choose, source);
      list.append(card);
    }
    if (!tracks.length) {
      const empty = document.createElement('p');
      empty.textContent = 'No audio excerpts match this search.';
      list.append(empty);
    }
    const pages = Math.max(1, Math.ceil(filteredTracks.length / pageSize));
    element('audio-page').textContent = `${filteredTracks.length} excerpts / page ${page + 1} of ${pages}`;
    element('audio-previous').disabled = page === 0;
    element('audio-next').disabled = page + 1 >= pages;
    updateDNA();
  }

  element('audio-previous').onclick = () => { if (page > 0) { page--; renderPage(); } };
  element('audio-next').onclick = () => {
    if ((page + 1) * pageSize < filteredTracks.length) { page++; renderPage(); }
  };

  element('audio-query').addEventListener('input', async event => {
    const request = ++requestNumber;
    try {
      const result = await jsonRequest('/api/audio/catalog?q=' + encodeURIComponent(event.target.value));
      if (request === requestNumber) render(result.tracks);
    } catch (error) {
      if (request === requestNumber) message(error.message);
    }
  });
  element('audio-preset').onclick = async () => {
    if (!study || dnaBusy) return;
    try {
      const records = await Promise.all(study.tracks.slice(0, 5).map(track => jsonRequest(
        '/api/record/' + encodeURIComponent(track.cover.dataset) + '/' + encodeURIComponent(track.cover.id))));
      if (dnaBusy) return;
      dnaSelection.clear();
      records.forEach(record => dnaSelection.set(keyOf(record), record));
      saveDNASelection();
      updateDNA();
      document.getElementById('dna-summary').replaceChildren();
      document.getElementById('dna-message').textContent = 'Five audio-study covers selected. Create My Visual DNA sends this group to TD.';
      message('Five covers selected. Choose Create My Visual DNA above to view your shared listening profile in TD.');
      document.getElementById('dna-create').focus();
    } catch (error) { message(error.message); }
  };
  async function refreshCatalog() {
    const button = element('audio-refresh');
    button.disabled = true;
    try {
      const result = await jsonRequest('/api/audio/catalog');
      study = result;
      setAudioCatalog(result.tracks);
      element('audio-heading').textContent = `Audio catalog / ${result.catalog_total} releases`;
      const request = ++requestNumber;
      const query = element('audio-query').value.trim();
      const matching = query ? await jsonRequest('/api/audio/catalog?q=' + encodeURIComponent(query)) : result;
      if (request === requestNumber) render(matching.tracks);
      message(`${result.catalog_total} excerpts analysed. Choose any five releases here for a shared listening profile in TD.`);
    } catch (error) {
      message(error.message);
    } finally {
      button.disabled = false;
    }
  }
  element('audio-refresh').onclick = refreshCatalog;
  refreshCatalog();
})();
