import kayak from '../assets/goat-island.webp'
import portrait from '../assets/maxwell.webp'
import sunset from '../assets/piha.webp'
import forest from '../assets/forest.webp'
import edge from '../assets/edge.webp'

export const scenes = [
  {
    id: 'alpine',
    canvasId: 'alpine',
    cropOffset: 18 / 962,
    name: 'Aoraki / Mount Cook',
    date: '2023-06',
    month: 'June 2023',
    coords: '43°35′42″ S  170°08′33″ E',
    image: portrait,
    alt: 'Maxwell Zhu in front of the snow-covered Southern Alps and glacial lake',
  },
  {
    id: 'piha',
    canvasId: 'coast',
    cropOffset: 470 / 1443,
    name: 'Piha Beach',
    date: '2025-03',
    month: 'March 2025',
    coords: '36°57′ S  174°28′ E',
    image: sunset,
    alt: 'Maxwell facing the sunset over the dunes at Piha Beach',
  },
  {
    id: 'nyc',
    canvasId: 'city',
    cropOffset: 0.16,
    name: 'Edge, New York City',
    date: '2024-01',
    month: 'January 2024',
    coords: '40°45′14″ N  74°00′02″ W',
    image: edge,
    alt: 'Maxwell at Edge above the lights of Manhattan at night',
  },
  {
    id: 'island',
    canvasId: 'island',
    name: 'Goat Island',
    date: '2025-12',
    month: 'December 2025',
    coords: '36°16′00″ S  174°47′43″ E',
    image: kayak,
    alt: 'Fiona and Maxwell paddling a clear kayak off Goat Island',
  },
  {
    id: 'forest',
    canvasId: 'forest',
    name: 'Tāne Mahuta',
    date: '2025-11',
    month: 'November 2025',
    coords: '35°36′03″ S  173°31′38″ E',
    image: forest,
    alt: 'Maxwell photographing the towering trunk and sunlit canopy of Tāne Mahuta',
  },
]
