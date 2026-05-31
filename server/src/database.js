export class Database {
  constructor() {
    this.users = [];
    this.cases = [];
    this.nextCaseId = 1;
  }

  seed(initialUsers, initialCases) {
    this.users = initialUsers.map((u) => ({ ...u }));
    this.cases = initialCases.map((c) => ({ ...c }));
    this.nextCaseId =
      this.cases.length > 0
        ? Math.max(...this.cases.map((c) => c.id)) + 1
        : 1;
  }

  findUserByName(name) {
    return this.users.find(
      (u) => u.name.toLowerCase() === name.toLowerCase()
    );
  }

  findUserById(id) {
    return this.users.find((u) => u.id === id);
  }

  getAssistants() {
    return this.users.filter((u) => u.role === "assistant");
  }

  findCaseById(id) {
    return this.cases.find((c) => c.id === Number(id));
  }

  getCasesForUser(user) {
    if (user.role === "lawyer") {
      return this.cases.filter((c) => c.ownerId === user.id);
    }
    return this.cases.filter((c) => c.assistantId === user.id);
  }

  insertCase(caseData) {
    const newCase = { id: this.nextCaseId++, ...caseData };
    this.cases.push(newCase);
    return newCase;
  }

  updateCase(id, updates) {
    const index = this.cases.findIndex((c) => c.id === Number(id));
    if (index === -1) return null;
    this.cases[index] = { ...this.cases[index], ...updates };
    return this.cases[index];
  }

  deleteCase(id) {
    const index = this.cases.findIndex((c) => c.id === Number(id));
    if (index === -1) return false;
    this.cases.splice(index, 1);
    return true;
  }

  updateUserConfiguration(userId, theme) {
    const user = this.findUserById(userId);
    if (!user) return null;
    user.configuration = { theme };
    user.lastModify = new Date().toISOString();
    return user;
  }
}
