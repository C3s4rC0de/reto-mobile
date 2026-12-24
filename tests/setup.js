/* global jest */
// Component tests exercise accessible controls independently of native icon font loading.
jest.mock('@expo/vector-icons/Feather', () => () => null);
