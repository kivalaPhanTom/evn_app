import { all } from 'redux-saga/effects'
import {
  authenSagaList,
  companyPlantSagaList,
  documentSagaList,
  gisSagaList,
  hydrologySagaList,
  modulesSagaList,
  powerSagaList,
  productOutputSagaList,
  repairScheduleSagaList,
  revenueProfitSagaList,
  techInfoSagaList,
} from '../domains'

export function* rootSaga() {
  yield all([
    authenSagaList(),
    companyPlantSagaList(),
    powerSagaList(),
    productOutputSagaList(),
    hydrologySagaList(),
    revenueProfitSagaList(),
    repairScheduleSagaList(),
    modulesSagaList(),
    techInfoSagaList(),
    documentSagaList(),
    gisSagaList(),
  ])
}

export default rootSaga
