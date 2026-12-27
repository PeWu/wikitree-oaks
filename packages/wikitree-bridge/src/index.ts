export {
  ViewBase,
  ViewError,
  WikiTreeOaksBridge,
  WikiTreePersonModel,
  createWikiTreeBridge,
  type GetPeopleOptions,
  type GetPeopleTuple,
  type GetRelativesOptions,
  type PostToApiRequest,
  type StatusLevel,
  type WikiTreeApiCompat,
  type WikiTreeBridgeCallbacks,
  type WtViewRegistryCompat,
} from './bridge.js';

export {
  computeDecade,
  formatWikiTreeDate,
  formatWikiTreeName,
  mergeNormalizedPerson,
  normalizeWikiTreePerson,
  type NormalizedWikiTreePerson,
  type WikiTreeDataStatus,
  type WtCompleteNameOptions,
  type WtDateOptions,
} from './normalize.js';

export * from './locale.js';
export * from './scope.js';
