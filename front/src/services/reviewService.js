import axios from 'axios';

export function fetchReviews() {
  return axios.get('/api/resenas')
    .then(res => res.data);
}

export function postReview({ puntuacion, comentario }) {
  return axios.post('/api/resenas', { puntuacion, comentario })
    .then(res => res.data);
}
