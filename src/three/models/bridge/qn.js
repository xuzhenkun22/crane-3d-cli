import { defineModel } from '../defineModel.js'
import { TOOL } from '../../../configuration/optionPresets.js'

export default defineModel('bridge-qn', 'bridge', { double: true, winch: true, reference: true }, [TOOL])
