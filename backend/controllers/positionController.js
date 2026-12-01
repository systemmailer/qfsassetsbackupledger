const {openPosition, getUserPositionTrade, getPositions, getPosition, markPositionAsLoss} = require('../services/positionService')

const handleOpenPosition = async (req, res) => {
    // console.log(req.body)
    try {
    const {userId, asset, amount, leverage, expiration, type} = req.body;
    if(!userId || !asset || !amount || !leverage || !expiration || !type) return res.status(400).json({message: 'Missing required fields'});
    const data = req.body
    const position = await openPosition(data);
    if(position.error) return res.status(400).json({message: position.error})
    res.status(201).json({ message: 'New position open', position });
  } catch (err) {
    res.status(500).json({ message: 'Error opening position trade', message: err.message });
  }
};

const handleGetPositions = async (req, res) => {
  const data = {
    page: req.query.page,
    limit: req.query.limit
  }
  const positions = await getPositions(data);
  if(positions.error) return res.status(400).json({message: positions.error})
    
  res.status(201).json(positions);
}

const handleGetPosition = async(req, res) => {
  if(req.params.id) return res.status(400).json({message: 'Position id is required'});
  const _id = req.params.id
  const position = await getPosition(_id);
  if(position.error) return res.status(400).json({message: position.error})

  res.status(201).json({ message: 'position', position });
}
const handleGetUserPositionTrade = async (req, res) => {
    const data = {
        userId: req.params.id
    }
    // if(!userId) return res.status(400).json({message: 'User id is required'});
    const position = await getUserPositionTrade(data);
    if(position.error) return res.status(400).json({message: position.error})
    res.status(201).json({ message: 'User position trade', position });
};

const handleMarkPositionAsLoss = async(req, res) => {
  if(!req.params.id) return res.status(400).json({message: 'Position id is required'});
  const _id = req.params.id

  const result = await markPositionAsLoss(_id);
  if(result.error) return res.status(400).json({message: result.error})
  // console.log(result)
  res.status(201).json({ message: 'Position marked as loss', result });
}
module.exports = {handleOpenPosition, handleGetPositions, handleGetPosition, handleGetUserPositionTrade, handleMarkPositionAsLoss}