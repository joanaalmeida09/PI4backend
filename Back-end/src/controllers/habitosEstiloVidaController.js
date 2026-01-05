const HabitosEstiloVida = require("../models/HabitosEstilosVida");

exports.obterHabitos = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    const habitos = await HabitosEstiloVida.findOne({
      where: { id_perfis },
      order: [['id_habitos_estilos_vida', 'DESC']]
    });

    return res.json(habitos);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao obter hábitos de vida." });
  }
};

exports.criarOuAtualizarHabitos = async (req, res) => {
  try {
    const { id_perfis } = req.params;
    const dados = req.body;

    const habitosExistentes = await HabitosEstiloVida.findOne({
      where: { id_perfis }
    });

    if (habitosExistentes) {
      await habitosExistentes.update(dados);
      return res.json({ message: "Hábitos de vida atualizados com sucesso." });
    }

    await HabitosEstiloVida.create({
      ...dados,
      id_perfis,
      data: new Date()
    });

    res.status(201).json({ message: "Hábitos de vida criados com sucesso." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao guardar hábitos de vida." });
  }
};
